import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Input } from '@/ui/input'
import { Button } from '@/ui/button'
import { cn } from '@/lib/utils'
import { Lock, User, ShieldOff, ArrowRight, ArrowUp, X, Eye, EyeOff } from 'lucide-react'

export interface NewSessionFormData {
    prompt: string
    username?: string
    password?: string
}

interface Props {
    open: boolean
    onClose: () => void
    onSubmit?: (data: NewSessionFormData) => void
}

const MAX_CHARS = 1000

const EXAMPLES = [
    { label: 'Price comparison', text: 'Find the best price for Sony WH-1000XM5 across Amazon, BestBuy & Walmart' },
    { label: 'Job search',       text: 'List remote senior React developer roles posted this week on LinkedIn with salary' },
    { label: 'Product research', text: 'Top espresso machines under $500 on Amazon — name, price, rating & top review' },
]

export function NewSessionModal({ open, onClose, onSubmit }: Props) {
    const navigate = useNavigate()
    const [prompt,    setPrompt]    = useState('')
    const [username,  setUsername]  = useState('')
    const [password,  setPassword]  = useState('')
    const [showCreds,    setShowCreds]    = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const textareaRef = useRef<HTMLTextAreaElement>(null)

    useEffect(() => {
        if (open) setTimeout(() => textareaRef.current?.focus(), 120)
    }, [open])

    useEffect(() => {
        if (!open) return
        const h = (e: KeyboardEvent) => { if (e.key === 'Escape') handleClose() }
        window.addEventListener('keydown', h)
        return () => window.removeEventListener('keydown', h)
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open])

    function handleClose() {
        onClose()
        setTimeout(() => { setPrompt(''); setUsername(''); setPassword(''); setShowCreds(false); setShowPassword(false) }, 250)
    }

    const canSubmit = prompt.trim().length > 0

    function handleSubmit(e?: React.FormEvent) {
        e?.preventDefault()
        if (!canSubmit) return
        onSubmit?.({ prompt: prompt.trim(), username: username.trim() || undefined, password: password || undefined })
        navigate('/app')
        handleClose()
    }

    function handleKeyDown(e: React.KeyboardEvent) {
        if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleSubmit()
    }

    return createPortal(
        <AnimatePresence>
            {open && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        key="bd"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.18 }}
                        onClick={handleClose}
                        style={{
                            position: 'fixed',
                            inset: 0,
                            zIndex: 9998,
                            background: 'rgba(0,0,0,0.32)',
                            backdropFilter: 'blur(2px)',
                        }}
                    />

                    {/*
                     * Centering wrapper — plain div handles top/left/transform
                     * so framer-motion on the inner div won't conflict with centering
                     */}
                    <div
                        style={{
                            position: 'fixed',
                            top: '50%',
                            left: '50%',
                            transform: 'translate(-50%, -50%)',
                            zIndex: 9999,
                            width: '100%',
                            maxWidth: 672,
                            padding: '0 16px',
                        }}
                    >
                        <motion.div
                            key="panel"
                            initial={{ opacity: 0, y: 20, scale: 0.96 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.97 }}
                            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                            className="rounded-xl border border-border bg-background"
                            style={{ boxShadow: '0 24px 64px rgba(0,0,0,0.18)' }}
                            onClick={e => e.stopPropagation()}
                        >
                            {/* Header */}
                            <div className="flex items-start justify-between px-6 pt-6 pb-5">
                                <div>
                                    <h2 className="text-[22px] font-bold text-foreground leading-tight">
                                        What do you want to find?
                                    </h2>
                                    <p className="text-[13px] text-muted-foreground mt-1">
                                        Pick an example or write your own prompt
                                    </p>
                                </div>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    onClick={handleClose}
                                    className="w-7 h-7 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary mt-0.5 shrink-0"
                                >
                                    <X size={15} />
                                </Button>
                            </div>

                            {/* Example cards */}
                            <div className="grid grid-cols-3 gap-2 px-6 pb-5">
                                {EXAMPLES.map(ex => (
                                    <Button
                                        key={ex.label}
                                        type="button"
                                        variant="ghost"
                                        asChild
                                        className={cn(
                                            'h-auto p-0 block w-full whitespace-normal font-normal',
                                        )}
                                    >
                                        <span
                                            onClick={() => { setPrompt(ex.text); textareaRef.current?.focus() }}
                                            className={cn(
                                                'cursor-pointer text-left block px-4 py-3 rounded-lg border text-[12.5px] leading-relaxed transition-colors',
                                                prompt === ex.text
                                                    ? 'border-foreground/30 bg-secondary text-foreground'
                                                    : 'border-border text-muted-foreground hover:border-foreground/20 hover:bg-secondary/50 hover:text-foreground',
                                            )}
                                        >
                                            <span className="block text-[11px] font-semibold uppercase tracking-wide text-muted-foreground mb-1">
                                                {ex.label}
                                            </span>
                                            {ex.text}
                                        </span>
                                    </Button>
                                ))}
                            </div>

                            <form onSubmit={handleSubmit} className="flex flex-col gap-3 px-6 pb-6">
                                {/* Textarea */}
                                <div className="flex flex-col rounded-lg border border-input bg-secondary/20 focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-1 transition-all">
                                    <textarea
                                        ref={textareaRef}
                                        value={prompt}
                                        onChange={e => setPrompt(e.target.value.slice(0, MAX_CHARS))}
                                        onKeyDown={handleKeyDown}
                                        placeholder="Ask whatever you want…"
                                        rows={4}
                                        className="w-full resize-none bg-transparent px-4 pt-5 pb-2 text-[13.5px] leading-relaxed placeholder:text-muted-foreground/50 focus:outline-none"
                                    />
                                    <div className="flex items-center justify-end gap-3 px-4 py-2.5 border-t border-border/60">
                                        <span className="text-[11px] text-muted-foreground">
                                            {prompt.length}/{MAX_CHARS}
                                        </span>
                                        <Button
                                            type="submit"
                                            disabled={!canSubmit}
                                            size="icon"
                                            className={cn(
                                                'w-8 h-8 rounded-lg transition-all',
                                                canSubmit ? 'text-white' : 'bg-secondary text-muted-foreground cursor-not-allowed',
                                            )}
                                            style={canSubmit ? { background: 'var(--color-brand)' } : {}}
                                            title="Start session (⌘+Enter)"
                                        >
                                            <ArrowUp size={14} />
                                        </Button>
                                    </div>
                                </div>

                                {/* Credentials */}
                                <div className="flex flex-col">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        className="flex items-center gap-1.5 h-auto text-[12px] text-muted-foreground hover:text-foreground py-1 px-0"
                                        onClick={() => setShowCreds(v => !v)}
                                    >
                                        <Lock size={12} />
                                        Credentials
                                        <motion.span
                                            animate={{ rotate: showCreds ? 90 : 0 }}
                                            transition={{ duration: 0.18 }}
                                            className="inline-flex"
                                        >
                                            <ArrowRight size={11} />
                                        </motion.span>
                                    </Button>

                                    <AnimatePresence initial={false}>
                                        {showCreds && (
                                            <motion.div
                                                key="creds"
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: 'auto' }}
                                                exit={{ opacity: 0, height: 0 }}
                                                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                                                style={{ overflow: 'hidden' }}
                                            >
                                                <div className="flex flex-col gap-2.5 p-4 rounded-xl bg-secondary/30 border border-border mt-2">
                                                    {/* Privacy note — inline, no floating tooltip */}
                                                    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                                                        <ShieldOff size={11} className="shrink-0" />
                                                        <span>Credentials are used for this session only — never stored or sent to our servers.</span>
                                                    </div>

                                                    <div className="grid grid-cols-2 gap-2.5">
                                                        <div className="flex flex-col gap-1">
                                                            <span className="text-[11.5px] font-medium text-foreground">Username / Email</span>
                                                            <div className="relative">
                                                                <User size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                                                                <Input
                                                                    value={username}
                                                                    onChange={e => setUsername(e.target.value)}
                                                                    placeholder="you@example.com"
                                                                    autoComplete="off"
                                                                    className="pl-7 h-8 text-[12.5px]"
                                                                />
                                                            </div>
                                                        </div>
                                                        <div className="flex flex-col gap-1">
                                                            <span className="text-[11.5px] font-medium text-foreground">Password</span>
                                                            <div className="relative">
                                                                <Lock size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                                                                <Input
                                                                    type={showPassword ? 'text' : 'password'}
                                                                    value={password}
                                                                    onChange={e => setPassword(e.target.value)}
                                                                    placeholder="••••••••"
                                                                    autoComplete="new-password"
                                                                    className="pl-7 pr-8 h-8 text-[12.5px]"
                                                                />
                                                                <Button
                                                                    type="button"
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    tabIndex={-1}
                                                                    onClick={() => setShowPassword(v => !v)}
                                                                    className="absolute right-1 top-1/2 -translate-y-1/2 w-6 h-6 text-muted-foreground hover:text-foreground"
                                                                >
                                                                    {showPassword ? <EyeOff size={12} /> : <Eye size={12} />}
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>

                                <span className="text-[11px] text-muted-foreground pt-1">⌘ + Enter to submit</span>
                            </form>
                        </motion.div>
                    </div>
                </>
            )}
        </AnimatePresence>,
        document.body,
    )
}
