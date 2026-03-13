import { useState, useRef, useCallback, useEffect } from 'react'
import { io, Socket } from 'socket.io-client'
import { env } from '@/env'
import { cn } from '@/lib/utils'
import {
    ArrowLeft, ArrowRight, RotateCcw, Search, Camera, Download,
    Maximize2, X, ChevronDown, ChevronUp, Wifi, WifiOff, Globe, Terminal,
} from 'lucide-react'
import { DevToolsPanel, type ConsoleEntry, type NetworkEntry, type LogLevel } from './DevToolsPanel'
import { Button } from '@/ui/button'

interface ReplayStatus { state: string; message: string; duration?: number }

// ─── Nav button ───────────────────────────────────────────────────────────────

// ─── Nav button uses Button with ghost + icon variant ─────────────────────────
function NavBtn({
    icon: Icon, onClick, disabled, title, className,
}: { icon: React.ElementType; onClick?: () => void; disabled?: boolean; title?: string; className?: string }) {
    return (
        <Button
            variant="ghost"
            size="icon"
            onClick={onClick}
            disabled={disabled}
            title={title}
            className={cn('w-7 h-7 text-muted-foreground', className)}
            style={{ borderRadius: 6 }}
        >
            <Icon size={15} strokeWidth={2} />
        </Button>
    )
}

// ─── Connection badge ─────────────────────────────────────────────────────────
function ConnBadge({ connected }: { connected: boolean }) {
    return (
        <div
            className={cn(
                'flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider',
            )}
            style={{
                borderRadius: 6,
                background: connected ? 'var(--color-status-live-bg)' : 'var(--color-status-error-bg)',
                color: connected ? 'var(--color-status-live)' : 'var(--color-status-error)',
            }}
        >
            {connected ? <Wifi size={11} strokeWidth={2.5} /> : <WifiOff size={11} strokeWidth={2.5} />}
            {connected ? 'Live' : 'Offline'}
        </div>
    )
}

// ─── Loading bar ──────────────────────────────────────────────────────────────
function LoadingBar({ progress, visible }: { progress: number; visible: boolean }) {
    return (
        <div className="absolute top-0 left-0 right-0 h-[2px] z-30 overflow-hidden">
            <div
                className="h-full"
                style={{
                    width: `${progress}%`,
                    background: 'var(--color-brand, #3b82f6)',
                    opacity: visible ? 1 : 0,
                    transition: visible ? 'width 0.4s ease, opacity 0.1s' : 'width 0.2s ease, opacity 0.4s 0.2s',
                }}
            />
        </div>
    )
}

// ─── BrowserView ──────────────────────────────────────────────────────────────
export function BrowserView() {
    const [socket, setSocket] = useState<Socket | null>(null)
    const [isConnected, setIsConnected] = useState(false)
    const [replayStatus, setReplayStatus] = useState<ReplayStatus | null>(null)
    const [countdown, setCountdown] = useState(0)
    const socketRef = useRef<Socket | null>(null)
    const canvasRef = useRef<HTMLCanvasElement>(null)

    const [url, setUrl] = useState('https://google.com')
    const [editingUrl, setEditingUrl] = useState(false)
    const [urlDraft, setUrlDraft] = useState(url)
    const [isFocused, setIsFocused] = useState(false)

    const [pageTitle, setPageTitle] = useState<string | null>(null)
    const [loadProgress, setLoadProgress] = useState(0)
    const [isLoading, setIsLoading] = useState(false)
    const loadTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)
    const justNavigatedRef = useRef(false)

    // DevTools
    const [devOpen, setDevOpen] = useState(false)
    const [devHeight, setDevHeight] = useState(240)
    const [isDraggingDev, setIsDraggingDev] = useState(false)
    const devDragRef = useRef<{ startY: number; startH: number } | null>(null)
    const [logs, setLogs] = useState<ConsoleEntry[]>([])
    const [network, setNetwork] = useState<NetworkEntry[]>([])
    const logIdRef = useRef(0)
    const netIdRef = useRef(0)

    const errorCount = logs.filter(l => l.level === 'error').length

    // ── Loading bar helpers ──────────────────────────────────────────────────
    const startLoading = useCallback(() => {
        if (loadTimerRef.current) clearInterval(loadTimerRef.current)
        setIsLoading(true); setLoadProgress(10)
        justNavigatedRef.current = true
        let prog = 10
        loadTimerRef.current = setInterval(() => {
            prog = Math.min(prog + (80 - prog) * 0.08, 80)
            setLoadProgress(prog)
        }, 80)
    }, [])

    const stopLoading = useCallback(() => {
        if (loadTimerRef.current) clearInterval(loadTimerRef.current)
        setLoadProgress(100)
        setTimeout(() => { setIsLoading(false); setLoadProgress(0) }, 400)
    }, [])

    // ── Socket setup ─────────────────────────────────────────────────────────
    useEffect(() => {
        const s = io(env.VITE_WS_URL, { transports: ['websocket'] })
        socketRef.current = s
        // Defer state update to keep effect body free of synchronous setState
        setTimeout(() => setSocket(s), 0)
        s.on('connect',    () => setIsConnected(true))
        s.on('disconnect', () => setIsConnected(false))
        s.on('page_title', (title: string) => setPageTitle(title))
        s.on('page_loaded', () => stopLoading())

        s.on('console_log', ({ level, args }: { level: LogLevel; args: string[] }) => {
            const now = new Date()
            const time = `${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}:${now.getSeconds().toString().padStart(2,'0')}`
            setLogs(prev => [...prev.slice(-499), { id: logIdRef.current++, level, args, time }])
        })
        s.on('network_request', ({ method, url: reqUrl }: { requestId: string; method: string; url: string }) => {
            setNetwork(prev => [...prev.slice(-299), { id: netIdRef.current++, method, url: reqUrl, reqStatus: 'pending' }])
        })
        s.on('network_response', ({ status, durationMs }: { requestId: string; status: number; durationMs: number }) => {
            setNetwork(prev => prev.map((r, i) =>
                i === prev.length - 1 ? { ...r, status, durationMs, reqStatus: 'done' } : r
            ))
        })

        s.on('replay_status', (status: ReplayStatus) => {
            setReplayStatus(status)
            if (status.state === 'waiting' && status.duration) setCountdown(Math.ceil(status.duration / 1000))
            else if (status.state === 'finished') setTimeout(() => setReplayStatus(null), 3000)
        })
        s.on('recording_data', (events: unknown[]) => {
            const blob = new Blob([JSON.stringify(events, null, 2)], { type: 'application/json' })
            const a = Object.assign(document.createElement('a'), {
                href: URL.createObjectURL(blob), download: `recording-${Date.now()}.json`,
            })
            document.body.appendChild(a); a.click(); document.body.removeChild(a)
        })

        const onFrame = ({ data }: { data: string }) => {
            const img = new Image()
            img.onload = () => {
                const ctx = canvasRef.current?.getContext('2d')
                if (ctx && canvasRef.current) ctx.drawImage(img, 0, 0, canvasRef.current.width, canvasRef.current.height)
            }
            img.src = `data:image/jpeg;base64,${data}`
            if (justNavigatedRef.current) { justNavigatedRef.current = false; stopLoading() }
        }
        s.on('frame', onFrame)

        return () => {
            s.off('frame', onFrame); s.disconnect()
            if (loadTimerRef.current) clearInterval(loadTimerRef.current)
        }
    }, [stopLoading])

    // Countdown ticker
    useEffect(() => {
        if (replayStatus?.state !== 'waiting' || countdown <= 0) return
        const t = setInterval(() => setCountdown(p => Math.max(0, p - 0.1)), 100)
        return () => clearInterval(t)
    }, [replayStatus, countdown])

    // ── DevTools drag-to-resize — same pattern as GlobalSettingsDrawer ────────
    const onDevDragStart = (e: React.MouseEvent) => {
        devDragRef.current = { startY: e.clientY, startH: devHeight }
        setIsDraggingDev(true)
        const onMove = (mv: MouseEvent) => {
            if (!devDragRef.current) return
            const delta = devDragRef.current.startY - mv.clientY
            setDevHeight(Math.min(600, Math.max(140, devDragRef.current.startH + delta)))
        }
        const onUp = () => {
            devDragRef.current = null
            setIsDraggingDev(false)
            window.removeEventListener('mousemove', onMove)
            window.removeEventListener('mouseup', onUp)
        }
        window.addEventListener('mousemove', onMove)
        window.addEventListener('mouseup', onUp)
    }

    // ── Canvas interaction ────────────────────────────────────────────────────
    const navigate = () => { startLoading(); socket?.emit('navigate', url) }
    const commitUrl = () => { setUrl(urlDraft); startLoading(); socket?.emit('navigate', urlDraft); setEditingUrl(false) }

    const interact = (type: string, e: React.MouseEvent | React.KeyboardEvent | React.WheelEvent) => {
        const canvas = canvasRef.current; if (!canvas) return
        const rect = canvas.getBoundingClientRect()
        const payload: Record<string, unknown> = { type }
        if (type.startsWith('mouse') || type === 'wheel') {
            const me = e as React.MouseEvent
            payload.x = (me.clientX - rect.left) * (canvas.width / rect.width)
            payload.y = (me.clientY - rect.top)  * (canvas.height / rect.height)
        }
        if (type === 'wheel') { const we = e as React.WheelEvent; payload.deltaX = we.deltaX; payload.deltaY = we.deltaY }
        if (type.startsWith('key')) { const ke = e as React.KeyboardEvent; payload.key = ke.key; payload.char = ke.key }
        socket?.emit('interaction', payload)
    }

    const takeScreenshot = () => {
        const canvas = canvasRef.current; if (!canvas) return
        const a = Object.assign(document.createElement('a'), {
            href: canvas.toDataURL('image/png'), download: `screenshot-${Date.now()}.png`,
        })
        document.body.appendChild(a); a.click(); document.body.removeChild(a)
    }

    return (
        <div className="flex flex-col h-full w-full overflow-hidden bg-muted">

            {/* ── Toolbar ── */}
            <div className="shrink-0 flex flex-col bg-background border-b border-border">

                {/* Top bar: title + status */}
                <div className="flex items-center justify-between px-4 py-2 border-b border-border">
                    <div className="flex items-center gap-2 min-w-0">
                        <Globe size={14} className="text-muted-foreground shrink-0" strokeWidth={2} />
                        <span className="text-[13px] font-bold text-foreground shrink-0">Browser</span>
                        {pageTitle && (
                            <>
                                <span className="text-muted-foreground/40 text-[12px] shrink-0">—</span>
                                <span className="text-[12px] text-muted-foreground truncate">{pageTitle}</span>
                            </>
                        )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                        {replayStatus && (
                            <div
                                className={cn('flex items-center gap-2 px-3 py-1 text-[11px] font-medium')}
                                style={{
                                    borderRadius: 6,
                                    background: replayStatus.state === 'waiting' ? 'var(--color-status-warn-bg)' : 'var(--color-status-live-bg)',
                                    color: replayStatus.state === 'waiting' ? 'var(--color-status-warn)' : 'var(--color-status-live)',
                                }}
                            >
                                {replayStatus.message}
                                {replayStatus.state === 'waiting' && (
                                    <span className="tabular-nums opacity-70">({countdown.toFixed(1)}s)</span>
                                )}
                            </div>
                        )}
                        <ConnBadge connected={isConnected} />
                    </div>
                </div>

                {/* Nav bar */}
                <div className="flex items-center gap-2 px-3 py-2">
                    <div className="flex items-center gap-0.5">
                        <NavBtn icon={ArrowLeft}  onClick={() => { startLoading(); socket?.emit('go_back')    }} disabled={!isConnected} title="Back" />
                        <NavBtn icon={ArrowRight} onClick={() => { startLoading(); socket?.emit('go_forward') }} disabled={!isConnected} title="Forward" />
                        <NavBtn icon={RotateCcw}  onClick={() => navigate()}                                    disabled={!isConnected} title="Reload" />
                    </div>

                    {/* URL bar */}
                    <div className="flex-1 relative">
                        {editingUrl ? (
                            <div className="flex items-center gap-2 h-8 px-3 border border-brand/20 bg-background ring-2 ring-brand/10" style={{ borderRadius: 6 }}>
                                <Search size={12} className="text-muted-foreground shrink-0" />
                                <input
                                    value={urlDraft} autoFocus
                                    onChange={e => setUrlDraft(e.target.value)}
                                    onKeyDown={e => { e.stopPropagation(); if (e.key === 'Enter') commitUrl(); if (e.key === 'Escape') setEditingUrl(false) }}
                                    onBlur={commitUrl}
                                    className="flex-1 text-[12.5px] text-foreground bg-transparent outline-none"
                                />
                                <Button variant="ghost" size="icon" onClick={() => setEditingUrl(false)} className="w-5 h-5 text-muted-foreground hover:text-foreground p-0">
                                    <X size={12} />
                                </Button>
                            </div>
                        ) : (
                            <Button
                                variant="ghost"
                                onClick={() => { setUrlDraft(url); setEditingUrl(true) }}
                                className="flex items-center gap-2 w-full h-8 px-3 text-left border border-border bg-secondary/60 hover:bg-secondary rounded-md justify-start"
                            >
                                <Search size={12} className="text-muted-foreground shrink-0" />
                                <span className="text-[12.5px] text-muted-foreground truncate flex-1">{url}</span>
                            </Button>
                        )}
                    </div>

                    <Button
                        variant="outline"
                        size="sm"
                        onClick={takeScreenshot}
                        disabled={!isConnected}
                        title="Screenshot"
                        className="flex items-center gap-1.5 h-7 px-2.5 text-[11.5px] font-medium text-muted-foreground disabled:opacity-30"
                    >
                        <Camera size={12} strokeWidth={2} /> Screenshot
                    </Button>

                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => socket?.emit('get_recording')}
                        title="Export recording"
                        className="flex items-center gap-1.5 h-7 px-2.5 text-[11.5px] font-medium text-muted-foreground"
                    >
                        <Download size={12} strokeWidth={2} /> Export
                    </Button>

                    <NavBtn icon={Maximize2} onClick={() => canvasRef.current?.requestFullscreen?.()} disabled={!isConnected} title="Fullscreen" />

                    {/* DevTools toggle */}
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDevOpen(v => !v)}
                        className={cn(
                            'flex items-center gap-1.5 px-2.5 h-7 text-[11.5px] font-medium border transition-all',
                            devOpen
                                ? 'border-transparent text-white'
                                : 'text-muted-foreground border-border hover:bg-secondary',
                        )}
                        style={{
                            borderRadius: 6,
                            background: devOpen ? 'var(--color-brand)' : undefined,
                        }}
                    >
                        <Terminal size={12} strokeWidth={2} />
                        DevTools
                        {errorCount > 0 && !devOpen && (
                            <span className="ml-0.5 px-1 py-0.5 text-[9px] font-bold rounded bg-red-100 text-red-600">{errorCount}</span>
                        )}
                        {devOpen ? <ChevronDown size={11} /> : <ChevronUp size={11} />}
                    </Button>
                </div>
            </div>

            {/* ── Canvas area ── */}
            <div
                className="flex-1 flex flex-col overflow-hidden relative min-h-0"
                onKeyDown={e => interact('keydown', e)}
                onKeyUp={e => interact('keyup', e)}
                tabIndex={0}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                style={{ outline: 'none' }}
            >
                <LoadingBar progress={loadProgress} visible={isLoading} />

                {!isFocused && isConnected && (
                    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
                        <div className="px-3 py-1.5 text-[11px] font-medium text-muted-foreground bg-background/90 border border-border shadow-sm" style={{ borderRadius: 6 }}>
                            Click to interact
                        </div>
                    </div>
                )}

                {/* Canvas */}
                <div className="flex-1 relative overflow-hidden bg-muted min-h-0">
                    {!isConnected && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 pointer-events-none">
                            <div className="flex items-center justify-center bg-secondary" style={{ width: 48, height: 48, borderRadius: 12 }}>
                                <Globe size={22} className="text-muted-foreground" strokeWidth={1.5} />
                            </div>
                            <p className="text-[12px] text-muted-foreground font-medium">Waiting for browser connection…</p>
                        </div>
                    )}
                    <canvas
                        ref={canvasRef} width={1280} height={720}
                        className="w-full h-full object-contain cursor-default"
                        onMouseMove={e => interact('mousemove', e)}
                        onMouseDown={e => interact('mousedown', e)}
                        onMouseUp={e => interact('mouseup', e)}
                        onWheel={e => interact('wheel', e)}
                    />
                </div>

                {/* ── DevTools panel — smooth height transition ── */}
                <div
                    className="shrink-0 flex flex-col overflow-hidden"
                    style={{
                        height: devOpen ? devHeight : 0,
                        transition: isDraggingDev ? 'none' : 'height 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                    }}
                >
                    {/* Drag handle */}
                    <div
                        onMouseDown={onDevDragStart}
                        className="shrink-0 flex items-center justify-center cursor-row-resize select-none bg-background border-t border-border"
                        style={{ height: 16, paddingTop: 4 }}
                    >
                        <div style={{ width: 36, height: 4, borderRadius: 99, background: 'var(--color-drag-handle)' }} />
                    </div>

                    <DevToolsPanel
                        logs={logs}
                        network={network}
                        onClearLogs={() => setLogs([])}
                        onClearNetwork={() => setNetwork([])}
                    />
                </div>
            </div>
        </div>
    )
}
