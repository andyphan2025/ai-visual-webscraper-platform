import { useState, useEffect, useRef } from 'react'
import io, { Socket } from 'socket.io-client'
import './index.css'

function App() {
    const [url, setUrl] = useState('https://google.com')
    const [isConnected, setIsConnected] = useState(false)
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const socketRef = useRef<Socket | null>(null)

    useEffect(() => {
        // Initial connection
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

        socket.on('recording_data', (events: any[]) => {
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

    const handleInteraction = (type: string, e: any) => {
        const canvas = canvasRef.current
        if (!canvas) return

        const rect = canvas.getBoundingClientRect()
        const scaleX = canvas.width / rect.width
        const scaleY = canvas.height / rect.height

        const payload: any = { type }

        if (type.startsWith('mouse') || type === 'wheel') {
            payload.x = (e.clientX - rect.left) * scaleX
            payload.y = (e.clientY - rect.top) * scaleY
        }

        if (type === 'wheel') {
            payload.deltaX = e.deltaX;
            payload.deltaY = e.deltaY;
        }

        if (type.startsWith('key')) {
            payload.key = e.key
        }

        // For simple typing char handling, keydown usually suffices, but we might want keypress

        socketRef.current?.emit('interaction', payload)
    }

    return (
        <div className="app-container"
            onKeyDown={(e) => handleInteraction('keydown', e)}
            onKeyUp={(e) => handleInteraction('keyup', e)}
            tabIndex={0} // Make div focusable to capture keyboard events
            style={{ outline: 'none' }}
        >
            <header>
                <h1>Browser Streamer</h1>
                <div className="status" style={{ color: isConnected ? '#4caf50' : '#f44336' }}>
                    {isConnected ? '● Connected' : '● Disconnected'}
                </div>
                <div className="controls">
                    <button onClick={handleBack}>&lt;</button>
                    <button onClick={handleForward}>&gt;</button>
                    <input
                        type="text"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        placeholder="Enter URL (e.g., https://google.com)"
                        onKeyDown={(e) => {
                            // Don't leak typing in input to browser stream
                            e.stopPropagation();
                            if (e.key === 'Enter') handleNavigate()
                        }}
                    />
                    <button onClick={handleNavigate}>Go</button>
                    <button onClick={handleDownloadRecording}>Download Recording</button>
                </div>
            </header>
            <main>
                <div id="browser-viewport">
                    <canvas
                        ref={canvasRef}
                        width={1280}
                        height={720}
                        style={{ maxWidth: '100%', aspectRatio: '16/9', cursor: 'default' }}
                        onMouseMove={(e) => handleInteraction('mousemove', e)}
                        onMouseDown={(e) => handleInteraction('mousedown', e)}
                        onMouseUp={(e) => handleInteraction('mouseup', e)}
                        onWheel={(e) => handleInteraction('wheel', e)}
                    />
                </div>
            </main>
        </div>
    )
}

export default App
