import { useState, useEffect, useRef } from 'react'
import io, { Socket } from 'socket.io-client'
import { ArrowLeft, ArrowRight, RotateCcw, Link, Globe, Wifi, WifiOff, Download } from 'lucide-react'
import './index.css'

import { Button } from './components/ui/button'
import { Input } from './components/ui/input'
import { Separator } from './components/ui/separator'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './components/ui/tooltip'
import { cn } from './lib/utils'

function BrowserStreamer() {
    const [url, setUrl] = useState('https://google.com')
    const [isConnected, setIsConnected] = useState(false)
    interface ReplayStatus {
        state: string;
        message: string;
        duration?: number;
    }

    const [replayStatus, setReplayStatus] = useState<ReplayStatus | null>(null);
    const [countdown, setCountdown] = useState<number>(0);
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const socketRef = useRef<Socket | null>(null)
    const [isFocused, setIsFocused] = useState(false)

    useEffect(() => {
        // Initial connection
        // Note: In a real app, connection logic might need to be centralized or passed down
        const socket = io('http://localhost:3000', {
            transports: ['websocket']
        })
        socketRef.current = socket

        socket.on('connect', () => {
            setIsConnected(true)
            console.log('Connected to backend')
        })

        socket.on('disconnect', () => {
            setIsConnected(false)
            console.log('Disconnected')
        })

        socket.on('frame', ({ data }: { data: string }) => {
            const img = new Image()
            img.onload = () => {
                const canvas = canvasRef.current
                if (canvas) {
                    const ctx = canvas.getContext('2d')
                    if (ctx) {
                        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
                    }
                }
            }
            img.src = `data:image/jpeg;base64,${data}`
        })

        socket.on('replay_status', (status: ReplayStatus) => {
            setReplayStatus(status);
            if (status.state === 'waiting' && status.duration) {
                setCountdown(Math.ceil(status.duration / 1000));
            } else if (status.state === 'finished') {
                setTimeout(() => setReplayStatus(null), 3000);
            }
        });

        socket.on('recording_data', (events: unknown[]) => {
            const blob = new Blob([JSON.stringify(events, null, 2)], { type: 'application/json' })
            const url = URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = `recording-${Date.now()}.json`
            document.body.appendChild(a)
            a.click()
            document.body.removeChild(a)
            URL.revokeObjectURL(url)
        });

        return () => {
            socket.disconnect()
        }
    }, [])

    useEffect(() => {
        let interval: ReturnType<typeof setInterval>;
        if (replayStatus?.state === 'waiting' && countdown > 0) {
            interval = setInterval(() => {
                setCountdown((prev) => Math.max(0, prev - 0.1));
            }, 100);
        }
        return () => clearInterval(interval);
    }, [replayStatus, countdown]);

    const handleNavigate = () => {
        socketRef.current?.emit('navigate', url)
    }

    const handleDownloadRecording = () => {
        socketRef.current?.emit('get_recording');
    }

    const handleBack = () => {
        socketRef.current?.emit('go_back');
    }

    const handleForward = () => {
        socketRef.current?.emit('go_forward');
    }

    const handleReplay = () => {
        socketRef.current?.emit('replay');
    }

    const handleInteraction = (
        type: string,
        e: React.MouseEvent<Element> | React.KeyboardEvent<Element> | React.WheelEvent<Element>
    ) => {
        const canvas = canvasRef.current
        if (!canvas) return

        const rect = canvas.getBoundingClientRect()
        const scaleX = canvas.width / rect.width
        const scaleY = canvas.height / rect.height

        const payload: Record<string, unknown> = { type }

        if (type.startsWith('mouse') || type === 'wheel') {
            const me = e as React.MouseEvent;
            payload.x = (me.clientX - rect.left) * scaleX
            payload.y = (me.clientY - rect.top) * scaleY
        }

        if (type === 'wheel') {
            const we = e as React.WheelEvent;
            payload.deltaX = we.deltaX;
            payload.deltaY = we.deltaY;
        }

        if (type.startsWith('key')) {
            const ke = e as React.KeyboardEvent;
            payload.key = ke.key
            payload.char = ke.key;
        }

        socketRef.current?.emit('interaction', payload)
    }

    return (
        <TooltipProvider>
            <div className="flex flex-col h-screen w-full bg-background text-foreground overflow-hidden selection:bg-primary/20">
                {/* Header / Toolbar */}
                <div className="flex flex-col border-b bg-card/50 backdrop-blur-sm z-10 p-2 gap-2 shadow-sm">
                    {/* Top Status Bar */}
                    <div className="flex items-center justify-between px-2 text-xs text-muted-foreground">
                        <div className="flex items-center gap-2">
                            <span className="font-semibold text-foreground flex items-center gap-2">
                                <Globe className="w-3.5 h-3.5" /> Browser Streamer
                            </span>
                            <Separator orientation="vertical" className="h-3" />
                            <span className={cn(
                                "flex items-center gap-1.5 transition-colors duration-300",
                                isConnected ? "text-emerald-500" : "text-destructive"
                            )}>
                                {isConnected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                                {isConnected ? 'Connected' : 'Disconnected'}
                            </span>
                        </div>
                        {replayStatus && (
                            <div className={cn(
                                "flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium animate-in fade-in slide-in-from-top-2",
                                replayStatus.state === 'waiting' ? "bg-amber-500/10 text-amber-500" : "bg-emerald-500/10 text-emerald-500"
                            )}>
                                <span>{replayStatus.message}</span>
                                {replayStatus.state === 'waiting' && <span className="tabular-nums">({countdown.toFixed(1)}s)</span>}
                            </div>
                        )}
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] uppercase font-bold tracking-wider opacity-50">Remote Session</span>
                        </div>
                    </div>

                    {/* Navigation Bar */}
                    <div className="flex items-center gap-2 px-1">
                        <div className="flex items-center gap-1">
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button variant="ghost" size="icon" onClick={handleBack} disabled={!isConnected} className="h-8 w-8">
                                        <ArrowLeft className="w-4 h-4" />
                                        <span className="sr-only">Back</span>
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>Back</TooltipContent>
                            </Tooltip>

                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button variant="ghost" size="icon" onClick={handleForward} disabled={!isConnected} className="h-8 w-8">
                                        <ArrowRight className="w-4 h-4" />
                                        <span className="sr-only">Forward</span>
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>Forward</TooltipContent>
                            </Tooltip>

                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button variant="ghost" size="icon" onClick={handleReplay} disabled={!isConnected} className="h-8 w-8 hover:text-primary">
                                        <RotateCcw className="w-4 h-4" />
                                        <span className="sr-only">Replay</span>
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>Replay Last Action</TooltipContent>
                            </Tooltip>
                        </div>

                        {/* URL Bar */}
                        <div className="flex-1 flex items-center gap-2 relative max-w-3xl mx-auto w-full">
                            <div className="relative w-full group">
                                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-foreground transition-colors">
                                    <Link className="w-4 h-4" />
                                </div>
                                <Input
                                    type="text"
                                    value={url}
                                    onChange={(e) => setUrl(e.target.value)}
                                    placeholder="Enter URL..."
                                    className="pl-9 pr-12 h-9 bg-muted/50 border-transparent shadow-inner focus-visible:bg-background focus-visible:border-ring transition-all"
                                    onKeyDown={(e) => {
                                        e.stopPropagation();
                                        if (e.key === 'Enter') handleNavigate()
                                    }}
                                />
                                <div className="absolute right-1 top-1/2 -translate-y-1/2">
                                    <Button
                                        size="sm"
                                        variant="secondary"
                                        className="h-7 px-3 text-xs"
                                        onClick={handleNavigate}
                                    >
                                        Go
                                    </Button>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-1">
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button variant="outline" size="sm" onClick={handleDownloadRecording} className="h-8 gap-2 text-xs">
                                        <Download className="w-3.5 h-3.5" />
                                        Recording
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>Download Session Recording</TooltipContent>
                            </Tooltip>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <main className="flex-1 flex items-center justify-center p-4 bg-zinc-950/50 overflow-hidden relative"
                    onKeyDown={(e) => handleInteraction('keydown', e)}
                    onKeyUp={(e) => handleInteraction('keyup', e)}
                    tabIndex={0}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    style={{ outline: 'none' }}
                >
                    <div className="relative w-full max-w-6xl aspect-video shadow-2xl rounded-lg overflow-hidden border border-border/40 group">
                        {!isFocused && (
                            <div className="absolute top-4 left-1/2 -translate-x-1/2 px-4 py-2 bg-background/80 backdrop-blur text-xs font-medium rounded-full border border-border/50 text-muted-foreground pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity z-20">
                                Click to focus and interact
                            </div>
                        )}

                        <canvas
                            ref={canvasRef}
                            width={1280}
                            height={720}
                            className="w-full h-full object-contain bg-white cursor-default"
                            onMouseMove={(e) => handleInteraction('mousemove', e)}
                            onMouseDown={(e) => handleInteraction('mousedown', e)}
                            onMouseUp={(e) => handleInteraction('mouseup', e)}
                            onWheel={(e) => handleInteraction('wheel', e)}
                        />
                    </div>
                </main>
            </div>
        </TooltipProvider>
    )
}

export default BrowserStreamer
