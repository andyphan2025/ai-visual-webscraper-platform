import { useEffect, useRef, useState } from 'react'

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
            bottom: window.innerHeight - rect.bottom, // anchor bottom of popover to bottom of button → opens upward
            left: rect.right + 8,                     // 8px gap to the right of the sidebar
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

    if (!open || !pos) return null

    return (
        <div
            ref={popRef}
            className="fixed z-[9999] flex flex-col overflow-hidden"
            style={{
                ...pos,           // spreads top/bottom + left correctly
                width: 360,
                background: '#fff',
                border: '1px solid #e5e5e5',
                borderRadius: 10,
                boxShadow: '0 8px 32px rgba(0,0,0,0.14)',
            }}
        >
            {/* Header */}
            <div className="flex items-center justify-between px-4 border-b" style={{ height: 40, borderColor: '#f0f0f0' }}>
                <p className="text-[12.5px] font-semibold text-zinc-800">Notifications</p>
                <button
                    className="text-[11px] font-medium text-blue-500 hover:text-blue-600 transition-colors"
                    onClick={onClose}
                >
                    Mark all read
                </button>
            </div>

            {/* List */}
            <div
                className="flex flex-col divide-y divide-zinc-50"
                style={{ maxHeight: 'calc(100vh - 120px)', overflowY: 'auto', scrollbarWidth: 'none' }}
            >
                {NOTIFS.map((n, i) => (
                    <div
                        key={i}
                        className="flex items-start gap-3 px-4 py-3 cursor-default"
                        style={{ background: n.unread ? '#f0f7ff' : 'transparent' }}
                        onMouseEnter={e => (e.currentTarget.style.background = n.unread ? '#e6f2ff' : '#fafafa')}
                        onMouseLeave={e => (e.currentTarget.style.background = n.unread ? '#f0f7ff' : 'transparent')}
                    >
                        {/* dot — mt-1 to align with first line of text */}
                        <div className="shrink-0 flex items-center justify-center mt-1" style={{ width: 8 }}>
                            {n.unread && <span className="w-2 h-2 rounded-full" style={{ background: '#3b82f6' }} />}
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-baseline justify-between gap-2">
                                <p className="text-[12px] font-semibold text-zinc-800 truncate">{n.title}</p>
                                <span className="text-[10.5px] text-zinc-400 shrink-0">{n.time}</span>
                            </div>
                            {/* line-clamp-2: show up to 2 lines, ellipsis after */}
                            <p className="text-[11px] text-zinc-500 mt-0.5 leading-[1.45]"
                               style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                {n.body}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
