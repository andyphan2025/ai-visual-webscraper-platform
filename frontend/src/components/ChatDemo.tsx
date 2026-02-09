import { useRef, useEffect } from 'react'
import { motion, useAnimation, useInView } from 'framer-motion'
import { Bot, User, Sparkles } from 'lucide-react'
import { cn } from '../lib/utils'

interface DefaultMessage {
    id: number;
    role: 'agent' | 'user';
    content: string;
}

const DEMO_TRANSCRIPT: DefaultMessage[] = [
    { id: 1, role: 'user', content: 'Navigate to amazon.com and find a mechanical keyboard' },
    { id: 2, role: 'agent', content: 'Sure, I am navigating to Amazon to search for mechanical keyboards.' },
    { id: 3, role: 'user', content: 'Filter by price under $100' },
    { id: 4, role: 'agent', content: 'Applying price filter. Here are the top rated options under $100.' },
]

export function ChatDemo() {
    return (
        <div className="w-full max-w-md mx-auto p-4 flex flex-col gap-4 relative">
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/10 to-background/50 pointer-events-none z-10" />
            {DEMO_TRANSCRIPT.map((msg, index) => (
                <ChatMessage key={msg.id} message={msg} delay={index * 1.5} />
            ))}
            <div className="flex items-center gap-2 p-3 rounded-lg border border-border/40 bg-muted/20 backdrop-blur-sm self-start mt-2">
                <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
                <span className="text-xs text-muted-foreground font-medium">AI Agent Active</span>
            </div>
        </div>
    )
}

function ChatMessage({ message, delay }: { message: DefaultMessage, delay: number }) {
    const controls = useAnimation()
    const ref = useRef(null)
    const inView = useInView(ref)

    useEffect(() => {
        if (inView) {
            controls.start("visible")
        }
    }, [controls, inView])

    return (
        <motion.div
            ref={ref}
            initial="hidden"
            animate="visible"
            variants={{
                hidden: { opacity: 0, y: 20 },
                visible: {
                    opacity: 1,
                    y: 0,
                    transition: {
                        delay: delay,
                        duration: 0.5,
                        ease: "easeOut"
                    }
                }
            }}
            className={cn(
                "flex gap-3 max-w-[90%]",
                message.role === 'user' ? "self-end flex-row-reverse" : "self-start"
            )}
        >
            <div className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center shrink-0 border shadow-sm",
                message.role === 'agent' ? "bg-primary text-primary-foreground border-primary" : "bg-muted text-muted-foreground border-border"
            )}>
                {message.role === 'agent' ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
            </div>
            <div className={cn(
                "px-4 py-2.5 rounded-2xl text-sm shadow-sm border",
                message.role === 'agent'
                    ? "bg-card text-card-foreground rounded-tl-none border-border/50"
                    : "bg-primary text-primary-foreground rounded-tr-none border-primary/20"
            )}>
                {message.content}
            </div>
        </motion.div>
    )
}
