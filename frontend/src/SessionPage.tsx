import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { BrowserView } from './components/BrowserView'
import { ChatInterface } from './components/ChatInterface'
import { ResizableLayout } from './components/ResizableLayout'
import { env } from './env'

export default function SessionPage() {
    const navigate = useNavigate()
    const [socket, setSocket] = useState<WebSocket | null>(null)
    const [isConnected, setIsConnected] = useState(false)

    useEffect(() => {
        const token = localStorage.getItem('token')
        if (!token) {
            navigate('/login')
            return
        }

        const ws = new WebSocket(`${env.VITE_WS_URL}?type=user&id=test-session-123`)
        setSocket(ws)

        ws.onopen = () => setIsConnected(true)
        ws.onclose = () => setIsConnected(false)

        return () => {
            ws.close()
        }
    }, [navigate])

    return (
        <ResizableLayout
            main={<BrowserView socket={socket} isConnected={isConnected} />}
            sidebar={<ChatInterface socket={socket} />}
        />
    )
}
