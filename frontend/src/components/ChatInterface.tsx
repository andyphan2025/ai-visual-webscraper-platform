import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bot, User, Send, StopCircle } from 'lucide-react'
import { Button } from '@/ui/button'
import { Input } from '@/ui/input'
import { cn } from '@/lib/utils'

interface Message {
    id: number;
    role: 'agent' | 'user';
    content: string;
}

interface ChatInterfaceProps {
    socket: WebSocket | null;
}

export function ChatInterface({ socket }: ChatInterfaceProps) {
    const [messages, setMessages] = useState<Message[]>([
        { id: 1, role: 'agent', content: 'Hello! I am your AI agent. How can I help you browse today?' }
    ])
    const [input, setInput] = useState('')
    const [isTyping, setIsTyping] = useState(false)
    const messagesEndRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (!socket) return;

        const handleMessage = (event: MessageEvent) => {
            try {
                const message = JSON.parse(event.data);
                if (message.type === 'agent-response') {
                    const agentMsg: Message = { id: Date.now(), role: 'agent', content: message.content }
                    setMessages(prev => [...prev, agentMsg])
                    setIsTyping(false)
                }
            } catch (err) {
                // Ignore non-json or unrelated messages
            }
        };

        socket.addEventListener('message', handleMessage);
        return () => socket.removeEventListener('message', handleMessage);
    }, [socket]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }

    useEffect(() => {
        scrollToBottom()
    }, [messages])

    const handleSend = () => {
        if (!input.trim() || !socket) return

        const userMsg: Message = { id: Date.now(), role: 'user', content: input }
        setMessages(prev => [...prev, userMsg])

        // Send to worker via Switchboard
        socket.send(JSON.stringify({
            type: 'agent-command',
            prompt: input
        }))

        setInput('')
        setIsTyping(true)
    }

    return (
        <div className="flex flex-col h-full bg-white border-l border-border/50">
            {/* Chat Header */}
            <div className="p-4 border-b border-border/50 bg-slate-50/50 backdrop-blur-sm flex items-center justify-between sticky top-0 z-10">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Bot className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                        <h2 className="font-semibold text-sm">AI Assistant</h2>
                        <div className="flex items-center gap-1.5">
                            <span className="relative flex h-2 w-2">
                                <span className={cn("animate-ping absolute inline-flex h-full w-full rounded-full opacity-75", isTyping ? "bg-amber-400" : "bg-emerald-400")}></span>
                                <span className={cn("relative inline-flex rounded-full h-2 w-2", isTyping ? "bg-amber-500" : "bg-emerald-500")}></span>
                            </span>
                            <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">
                                {isTyping ? 'Thinking...' : 'Ready'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                <AnimatePresence initial={false}>
                    {messages.map((message) => (
                        <motion.div
                            key={message.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={cn(
                                "flex gap-3 max-w-[90%]",
                                message.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
                            )}
                        >
                            <div className={cn(
                                "w-8 h-8 rounded-full flex items-center justify-center shrink-0 border shadow-sm mt-1",
                                message.role === 'agent' ? "bg-white text-primary border-border" : "bg-slate-100 text-slate-600 border-transparent"
                            )}>
                                {message.role === 'agent' ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                            </div>
                            <div className={cn(
                                "px-4 py-2.5 rounded-2xl text-sm shadow-sm border",
                                message.role === 'agent'
                                    ? "bg-white text-foreground rounded-tl-none border-border"
                                    : "bg-primary text-primary-foreground rounded-tr-none border-primary/20"
                            )}>
                                {message.content}
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
                {isTyping && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex gap-3 max-w-[90%] mr-auto"
                    >
                        <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 border shadow-sm mt-1 bg-white text-primary border-border">
                            <Bot className="w-4 h-4" />
                        </div>
                        <div className="px-4 py-3 rounded-2xl rounded-tl-none bg-white border border-border text-foreground shadow-sm flex gap-1.5 items-center">
                            <span className="w-1.5 h-1.5 bg-primary/40 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                            <span className="w-1.5 h-1.5 bg-primary/40 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                            <span className="w-1.5 h-1.5 bg-primary/40 rounded-full animate-bounce"></span>
                        </div>
                    </motion.div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 border-t border-border/50 bg-white">
                <div className="relative flex items-center gap-2">
                    <Input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                        placeholder="Ask the agent to do something..."
                        className="pr-24 h-12 rounded-full border-border/60 hover:border-primary/50 focus-visible:border-primary/50 focus-visible:ring-primary/20 bg-slate-50 shadow-sm transition-all"
                    />
                    <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-1">
                        <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 rounded-full hover:bg-slate-200 text-muted-foreground"
                            disabled={isTyping}
                        >
                            <StopCircle className="w-4 h-4" />
                        </Button>
                        <Button
                            size="icon"
                            className="h-10 w-10 rounded-full shadow-md"
                            onClick={handleSend}
                            disabled={!input.trim()}
                        >
                            <Send className="w-4 h-4" />
                        </Button>
                    </div>
                </div>
                <div className="mt-2 text-center">
                    <p className="text-[10px] text-muted-foreground">
                        AI Agent can make mistakes. Verify important actions.
                    </p>
                </div>
            </div>
        </div>
    )
}
