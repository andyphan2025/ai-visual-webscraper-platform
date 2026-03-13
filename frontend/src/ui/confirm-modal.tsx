import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'
import { Button } from './button'

// ─── Types ────────────────────────────────────────────────────────────────────
export interface ConfirmModalProps {
    /** Whether the modal is visible */
    open: boolean
    /** Dialog title */
    title?: string
    /** Descriptive message below the title */
    message?: string
    /** Text for the destructive confirm button (default: "Confirm") */
    confirmLabel?: string
    /** Text for the cancel button (default: "Cancel") */
    cancelLabel?: string
    /** Called when user clicks confirm */
    onConfirm: () => void
    /** Called when user clicks cancel or presses Escape */
    onCancel: () => void
    /** Extra class on the dialog panel */
    className?: string
}

// ─── Component ────────────────────────────────────────────────────────────────
export function ConfirmModal({
    open,
    title = 'Are you sure?',
    message,
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    onConfirm,
    onCancel,
    className,
}: ConfirmModalProps) {
    const confirmRef = useRef<HTMLButtonElement>(null)

    // Keyboard: Escape → cancel, Enter → confirm
    useEffect(() => {
        if (!open) return
        const handler = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onCancel()
            if (e.key === 'Enter')  onConfirm()
        }
        window.addEventListener('keydown', handler)
        return () => window.removeEventListener('keydown', handler)
    }, [open, onCancel, onConfirm])

    // Auto-focus confirm button when opened
    useEffect(() => {
        if (open) confirmRef.current?.focus()
    }, [open])

    return (
        <AnimatePresence>
            {open && (
                /* Backdrop */
                <motion.div
                    key="bd"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.16 }}
                    className="fixed inset-0 z-50 flex items-center justify-center p-4"
                    style={{ background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(2px)' }}
                    onClick={onCancel}
                >
                    {/* Panel */}
                    <motion.div
                        key="panel"
                        initial={{ opacity: 0, y: 12, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.98 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className={cn(
                            'relative w-full max-w-sm rounded-lg border border-border bg-card shadow-2xl p-6 flex flex-col gap-4',
                            className,
                        )}
                        onClick={e => e.stopPropagation()}
                    >
                {/* Title */}
                <div className="flex flex-col gap-1">
                    <h2 className="text-[15px] font-semibold text-foreground leading-snug">
                        {title}
                    </h2>
                    {message && (
                        <p className="text-[13px] text-muted-foreground leading-relaxed">
                            {message}
                        </p>
                    )}
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-2">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 px-3 text-[12.5px]"
                        onClick={onCancel}
                    >
                        {cancelLabel}
                    </Button>
                    <Button
                        ref={confirmRef}
                        size="sm"
                        className="h-8 px-3 text-[12.5px]"
                        style={{
                            background: 'var(--color-status-error)',
                            color: '#fff',
                        }}
                        onClick={onConfirm}
                    >
                        {confirmLabel}
                    </Button>
                </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}
