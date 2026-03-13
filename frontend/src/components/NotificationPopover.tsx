import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/ui/button'

export const NOTIFS = [
    { title: 'Job completed',   body: 'Product price monitor — 142 records extracted', time: '2m ago',  unread: true  },
    { title: 'Error alert',     body: 'Competitor scrape timed out on page 3',         time: '18m ago', unread: true  },
    { title: 'Session started', body: 'New session opened on google.com',              time: '34m ago', unread: false },
    { title: 'Job completed',   body: 'Daily news digest — 56 articles collected',     time: '1h ago',  unread: false },
]

export function NotificationPopover({
    open,
    onClose,
    anchorRef,
}: {
    open: boolean
    onClose: () => void
    anchorRef: React.RefObject<HTMLElement | null>
}) {
    const popRef = useRef<HTMLDivElement>(null)
    const [pos, setPos] = useState<{ top?: number; bottom?: number; left: number } | null>(null)

    // Compute fixed position from the anchor element
    useEffect(() => {
        if (!open || !anchorRef.current) return
        const rect = anchorRef.current.getBoundingClientRect()
        setPos({
            bottom: window.innerHeight - rect.bottom,
            left: rect.right + 8,
        })
    }, [open, anchorRef])

    // Close on outside click
    useEffect(() => {
        if (!open) return
        const handler = (e: MouseEvent) => {
            if (
                popRef.current && !popRef.current.contains(e.target as Node) &&
                anchorRef.current && !anchorRef.current.contains(e.target as Node)
            ) onClose()
        }
        document.addEventListener('mousedown', handler)
        return () => document.removeEventListener('mousedown', handler)
    }, [open, onClose, anchorRef])

    return (
        <AnimatePresence>
            {(open && pos) && (
                <motion.div
                    ref={popRef}
                    key="notif"
                    initial={{ opacity: 0, scale: 0.95, y: -6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -6 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className="fixed z-[9999] flex flex-col overflow-hidden bg-background border border-border"
                    style={{
                        ...pos,
                        width: 360,
                        borderRadius: 10,
                        boxShadow: '0 8px 32px rgba(0,0,0,0.14)',
                        transformOrigin: 'top left',
                    }}
                >
            {/* Header */}
            <div className="flex items-center justify-between px-4 border-b border-border" style={{ height: 40 }}>
                <p className="text-[12.5px] font-semibold text-foreground">Notifications</p>
                <Button
                    variant="ghost"
                    size="sm"
                    className="text-[11px] font-medium h-auto px-0 py-0"
                    style={{ color: 'var(--color-info)' }}
                    onClick={onClose}
                >
                    Mark all read
                </Button>
            </div>

            {/* List */}
            <div
                className="flex flex-col divide-y divide-border"
                style={{ maxHeight: 'calc(100vh - 120px)', overflowY: 'auto', scrollbarWidth: 'none' }}
            >
                {NOTIFS.map((n, i) => (
                    <div
                        key={i}
                        className="flex items-start gap-3 px-4 py-3 cursor-default transition-colors"
                        style={{ background: n.unread ? 'var(--color-info-bg)' : 'transparent' }}
                        onMouseEnter={e => (e.currentTarget.style.background = n.unread ? '#e6f2ff' : 'var(--color-secondary)')}
                        onMouseLeave={e => (e.currentTarget.style.background = n.unread ? 'var(--color-info-bg)' : 'transparent')}
                    >
                        {/* dot */}
                        <div className="shrink-0 flex items-center justify-center mt-1" style={{ width: 8 }}>
                            {n.unread && <span className="w-2 h-2 rounded-full" style={{ background: 'var(--color-info)' }} />}
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-baseline justify-between gap-2">
                                <p className="text-[12px] font-semibold text-foreground truncate">{n.title}</p>
                                <span className="text-[10.5px] text-muted-foreground shrink-0">{n.time}</span>
                            </div>
                            <p className="text-[11px] text-muted-foreground mt-0.5 leading-[1.45]"
                               style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                {n.body}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}
