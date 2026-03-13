import { useState, useEffect, useRef, useCallback } from 'react'
import { BrowserView } from './BrowserView'
import { ChatInterface } from './ChatInterface'
import { GlobalSettingsDrawer } from './GlobalSettingsDrawer'
import { NavSidebar } from './NavSidebar'

// ─── Drag handle between browser and chat panels ──────────────────────────────
function PanelDragHandle({ onMouseDown }: { onMouseDown: (e: React.MouseEvent) => void }) {
    const [hover, setHover] = useState(false)
    return (
        <div
            className="relative w-1.5 shrink-0 flex items-center justify-center cursor-col-resize z-10 transition-colors"
            style={{ background: hover ? 'var(--color-border)' : 'var(--color-secondary)' }}
            onMouseDown={onMouseDown}
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
        >
            <div
                className="h-10 w-1 rounded-full transition-all"
                style={{ background: hover ? 'var(--color-muted-foreground)' : 'var(--color-border)' }}
            />
        </div>
    )
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function SessionPage() {
    const [navCollapsed,  setNavCollapsed]  = useState(true)
    const [settingsOpen,  setSettingsOpen]  = useState(false)
    const [notifOpen,     setNotifOpen]     = useState(false)
    const [splitPct,      setSplitPct]      = useState(() => {
        try { return parseFloat(localStorage.getItem('session-split-pct') || '60') || 60 } catch { return 60 }
    })

    const isDragging   = useRef(false)
    const containerRef = useRef<HTMLDivElement>(null)

    const onDragStart = useCallback((e: React.MouseEvent) => {
        e.preventDefault()
        isDragging.current = true
    }, [])

    useEffect(() => {
        const onMove = (e: MouseEvent) => {
            if (!isDragging.current || !containerRef.current) return
            const rect = containerRef.current.getBoundingClientRect()
            const navW = navCollapsed ? 52 : 220
            const pct  = ((e.clientX - rect.left - navW) / (rect.width - navW)) * 100
            setSplitPct(Math.min(Math.max(pct, 25), 75))
        }
        const onUp = () => {
            if (isDragging.current) {
                isDragging.current = false
                setSplitPct(prev => {
                    // eslint-disable-next-line no-empty
                    try { localStorage.setItem('session-split-pct', String(prev)) } catch {}
                    return prev
                })
            }
        }
        window.addEventListener('mousemove', onMove)
        window.addEventListener('mouseup',   onUp)
        return () => {
            window.removeEventListener('mousemove', onMove)
            window.removeEventListener('mouseup',   onUp)
        }
    }, [navCollapsed])

    return (
        <div
            ref={containerRef}
            className="flex h-screen w-screen overflow-hidden relative"
            style={{ background: '#f5f5f5' }}
        >
            {/* Sidebar */}
            <NavSidebar
                activeNavId="session"
                collapsed={navCollapsed}
                onToggle={() => setNavCollapsed(v => !v)}
                notifOpen={notifOpen}
                onNotifOpen={() => setNotifOpen(v => !v)}
                onSettingsOpen={() => setSettingsOpen(v => !v)}
            />

            {/* Split work area */}
            <div className="flex flex-1 overflow-hidden">

                {/* Browser panel */}
                <div className="flex flex-col overflow-hidden p-2" style={{ width: `${splitPct}%` }}>
                    <div
                        className="flex-1 overflow-hidden rounded-lg border border-border"
                        style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.10), 0 1px 4px rgba(0,0,0,0.06)' }}
                    >
                        <BrowserView />
                    </div>
                </div>

                {/* Drag handle */}
                <PanelDragHandle onMouseDown={onDragStart} />

                {/* Chat panel */}
                <div className="flex flex-col overflow-hidden flex-1 p-2" style={{ minWidth: 260 }}>
                    <div
                        className="flex-1 overflow-hidden rounded-lg border border-border"
                        style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.10), 0 1px 4px rgba(0,0,0,0.06)' }}
                    >
                        <ChatInterface />
                    </div>
                </div>
            </div>

            {/* Global settings drawer */}
            <GlobalSettingsDrawer open={settingsOpen} onClose={() => setSettingsOpen(false)} />
        </div>
    )
}
