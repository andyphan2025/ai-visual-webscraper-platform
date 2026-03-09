import { useState, useRef, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUp, MonitorPlay, Loader2 } from 'lucide-react'
import { Button } from '@/ui/button'

interface Message {
    id: number
    role: 'agent' | 'user'
    content: string
    steps?: string[]
}



// ─── Typing dots ──────────────────────────────────────────────────────────────
function TypingDots() {
    return (
        <div
            className="inline-flex items-center gap-1.5 px-4 py-3 bg-background border border-border"
            style={{ borderRadius: 6 }}
        >
            {[0, 1, 2].map(i => (
                <span key={i} className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40 animate-bounce"
                    style={{ animationDelay: `${i * 0.15}s` }} />
            ))}
        </div>
    )
}

// ─── Agent message ────────────────────────────────────────────────────────────
function AgentMessage({ msg }: { msg: Message }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col gap-2 w-3/4"
        >
            {/* Content card */}
            <div
                className="px-4 py-3 bg-background border border-border"
                style={{ borderRadius: 6 }}
            >
                <p className="text-[13.5px] text-foreground leading-relaxed">{msg.content}</p>

                {/* Numbered steps if any */}
                {msg.steps && msg.steps.length > 0 && (
                    <ol className="mt-3 flex flex-col gap-3">
                        {msg.steps.map((step, i) => (
                            <li key={i} className="flex gap-3 items-start">
                                <span className="shrink-0 text-[11px] font-bold text-muted-foreground mt-0.5 w-4 text-right">{i + 1}</span>
                                <span className="text-[13px] font-mono text-foreground/70 leading-relaxed">{step}</span>
                            </li>
                        ))}
                    </ol>
                )}
            </div>
        </motion.div>
    )
}

// ─── User message ─────────────────────────────────────────────────────────────
function UserMessage({ msg }: { msg: Message }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="flex justify-end"
        >
            <div
                className="max-w-[82%] px-4 py-2.5 text-[13.5px] leading-relaxed text-primary-foreground"
                style={{
                    background: 'var(--color-brand)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: 6,
                }}
            >
                {msg.content}
            </div>
        </motion.div>
    )
}

// ─── Chat interface ───────────────────────────────────────────────────────────
export function ChatInterface() {
    const [messages, setMessages] = useState<Message[]>([
        {
            id: 1,
            role: 'agent',
            content: "Hi! I'm your AI agent. Tell me what you'd like to scrape or automate, and I'll handle the rest.",
        },
    ])
    const [input, setInput] = useState('')
    const [isTyping, setIsTyping] = useState(false)
    const bottomRef = useRef<HTMLDivElement>(null)
    const inputRef = useRef<HTMLTextAreaElement>(null)

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages, isTyping])

    const handleSend = () => {
        const text = input.trim()
        if (!text || isTyping) return

        setMessages(prev => [...prev, { id: Date.now(), role: 'user', content: text }])
        setInput('')
        setIsTyping(true)

        setTimeout(() => {
            setMessages(prev => [...prev, {
                id: Date.now() + 1,
                role: 'agent',
                content: `Got it. Here's the plan for: "${text}"`,
                steps: [
                    'Navigate to the target URL.',
                    'Wait for the page to fully load.',
                    `Extract the requested data.`,
                    'Return results as structured JSON.',
                ],
            }])
            setIsTyping(false)
        }, 1800)
    }

    const handleKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSend()
        }
    }

    return (
        <div className="flex flex-col h-full bg-surface">

            {/* ── Header ── */}
            <div className="flex items-center justify-between shrink-0 px-5 border-b border-border bg-background"
                style={{ height: 52 }}>
                <div className="flex items-center gap-2">
                    <MonitorPlay size={15} className="text-foreground" strokeWidth={2} />
                    <p className="text-[15px] font-semibold text-foreground tracking-tight">Live Session</p>
                </div>
            </div>

            {/* ── Messages ── */}
            <div className="flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-6">
                <AnimatePresence initial={false}>
                    {messages.map(msg =>
                        msg.role === 'agent'
                            ? <AgentMessage key={msg.id} msg={msg} />
                            : <UserMessage key={msg.id} msg={msg} />
                    )}
                </AnimatePresence>

                {/* Typing indicator */}
                {isTyping && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        <TypingDots />
                    </motion.div>
                )}

                <div ref={bottomRef} />
            </div>

            {/* ── Input ── */}
            <div className="shrink-0 px-4 pb-4 pt-2 bg-background border-t border-border">
                <div
                    className="flex items-end gap-2 border border-border px-3 py-2 bg-background transition-all focus-within:border-brand/30 focus-within:ring-1 focus-within:ring-brand/10"
                    style={{ borderRadius: 6 }}
                >
                    <textarea
                        ref={inputRef}
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        onKeyDown={handleKey}
                        placeholder="Ask the agent to do something…"
                        rows={1}
                        className="flex-1 resize-none bg-transparent text-[13.5px] text-foreground placeholder:text-muted-foreground outline-none leading-relaxed min-h-[24px] max-h-[120px] overflow-y-auto"
                        style={{ scrollbarWidth: 'none' }}
                    />

                    <div className="flex items-center gap-1 shrink-0">
                        <Button
                            onClick={isTyping ? () => setIsTyping(false) : handleSend}
                            disabled={!isTyping && !input.trim()}
                            className="flex items-center justify-center w-8 h-8 p-0 disabled:opacity-40 disabled:cursor-not-allowed"
                            style={{
                                borderRadius: 6,
                                background: isTyping ? 'var(--color-brand)' : input.trim() ? 'var(--color-brand)' : 'var(--color-secondary)',
                            }}
                            title={isTyping ? 'Stop' : 'Send'}
                        >
                            {isTyping
                                ? <Loader2 size={14} color="var(--color-primary-foreground)" strokeWidth={2.5} className="animate-spin" />
                                : <ArrowUp size={14} color={input.trim() ? 'var(--color-primary-foreground)' : 'var(--color-muted-foreground)'} strokeWidth={2.5} />
                            }
                        </Button>
                    </div>
                </div>
                <p className="text-center text-[10px] text-muted-foreground mt-2">
                    Shift+Enter for new line · Enter to send
                </p>
            </div>
        </div>
    )
}
