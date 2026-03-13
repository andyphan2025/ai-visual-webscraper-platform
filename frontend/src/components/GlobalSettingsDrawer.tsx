import { useState, useRef } from 'react'
import { X, Settings, Plug, Briefcase } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Toggle } from '@/ui/toggle'
import { Badge, jobStatusVariant } from '@/ui/badge'
import { SectionLabel } from '@/ui/section-label'
import { Button } from '@/ui/button'

const TABS = [
    { id: 'jobs',         label: 'Jobs',         icon: Briefcase },
    { id: 'integrations', label: 'Integrations', icon: Plug },
    { id: 'settings',     label: 'Settings',     icon: Settings },
] as const
type TabId = typeof TABS[number]['id']

const JOBS = [
    { name: 'Product price monitor', type: 'Recurring', status: 'Running',   pct: 62,  dur: '4m 21s', since: 'Started Mar 7, 09:12' },
    { name: 'Competitor scrape',     type: 'One-time',  status: 'Queued',    pct: 0,   dur: '—',      since: 'Queued Mar 7, 13:45'  },
    { name: 'Daily news digest',     type: 'Recurring', status: 'Completed', pct: 100, dur: '1m 08s', since: 'Started Mar 7, 06:00' },
]
const INTEGRATIONS = [
    { name: 'Slack',   status: 'Connected',  dot: 'var(--color-status-live)', since: 'Connected Mar 1, 2025' },
    { name: 'Webhook', status: 'Not set up', dot: 'var(--color-progress-done)', since: null },
    { name: 'Zapier',  status: 'Not set up', dot: 'var(--color-progress-done)', since: null },
]

export function GlobalSettingsDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
    const [tab, setTab] = useState<TabId>('jobs')
    const [ev, setEv] = useState({ session: true, job: true, error: false, digest: false })
    const [ch, setCh] = useState({ inapp: true, email: false, slack: false })
    const [drawerHeight, setDrawerHeight] = useState(320)
    const [isDragging, setIsDragging] = useState(false)
    const dragRef = useRef<{ startY: number; startH: number } | null>(null)

    const onDragStart = (e: React.MouseEvent) => {
        dragRef.current = { startY: e.clientY, startH: drawerHeight }
        setIsDragging(true)
        const onMove = (mv: MouseEvent) => {
            if (!dragRef.current) return
            const delta = dragRef.current.startY - mv.clientY
            setDrawerHeight(Math.min(600, Math.max(160, dragRef.current.startH + delta)))
        }
        const onUp = () => {
            dragRef.current = null
            setIsDragging(false)
            window.removeEventListener('mousemove', onMove)
            window.removeEventListener('mouseup', onUp)
        }
        window.addEventListener('mousemove', onMove)
        window.addEventListener('mouseup', onUp)
    }

    return (
        <div
            className="absolute bottom-0 left-0 right-0 z-50 flex flex-col overflow-hidden bg-background"
            style={{
                borderTop: '1px solid var(--color-border)',
                borderRadius: '10px 10px 0 0',
                boxShadow: '0 -8px 40px rgba(0,0,0,0.12)',
                height: open ? drawerHeight : 0,
                opacity: open ? 1 : 0,
                transition: isDragging ? 'none' : 'height 0.25s cubic-bezier(0.4,0,0.2,1), opacity 0.2s ease',
                pointerEvents: open ? 'auto' : 'none',
            }}
        >
            {/* Drag handle */}
            <div
                onMouseDown={onDragStart}
                className="shrink-0 flex items-center justify-center cursor-row-resize select-none"
                style={{ height: 16, paddingTop: 6 }}
            >
                <div style={{ width: 36, height: 4, borderRadius: 99, background: 'var(--color-drag-handle)' }} />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between shrink-0 px-4 border-b border-border" style={{ height: 40 }}>
                <div className="flex items-center gap-0.5">
                    {TABS.map(({ id, label, icon: Icon }) => (
                        <Button
                            key={id}
                            variant="ghost"
                            size="sm"
                            onClick={() => setTab(id)}
                            className={cn(
                                'h-full px-3 text-[11.5px] font-medium rounded-none border-b-2 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5',
                                tab === id
                                    ? 'border-brand text-foreground'
                                    : 'border-transparent text-muted-foreground hover:text-foreground',
                            )}
                        >
                            <Icon size={12} strokeWidth={2} />
                            {label}
                        </Button>))}
                </div>
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={onClose}
                    className="w-6 h-6"
                    style={{ borderRadius: 6 }}
                >
                    <X size={14} />
                </Button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: 'none' }}>

                {tab === 'jobs' && (
                    <div className="flex flex-col gap-2 p-3">
                        {JOBS.map(j => (
                            <div key={j.name} className="flex items-center gap-3 px-3 py-2.5 border border-border" style={{ borderRadius: 8 }}>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1.5">
                                        <p className="text-[12.5px] font-semibold text-foreground truncate">{j.name}</p>
                                        <span className="shrink-0 text-[10px] font-medium text-muted-foreground px-1.5 py-0.5 bg-secondary" style={{ borderRadius: 99 }}>{j.type}</span>
                                    </div>
                                    <div className="h-1 rounded-full overflow-hidden mb-1.5" style={{ background: 'var(--color-progress-track)' }}>
                                        <div className="h-full rounded-full" style={{
                                            width: `${j.pct}%`,
                                            background: j.pct === 100 ? 'var(--color-progress-done)' : 'var(--color-brand)',
                                            transition: 'width 0.4s',
                                        }} />
                                    </div>
                                    <p className="text-[10.5px] text-muted-foreground">{j.since}</p>
                                </div>
                                <div className="flex flex-col items-end gap-1 shrink-0">
                                    <Badge variant={jobStatusVariant(j.status)}>{j.status}</Badge>
                                    <span className="text-[10.5px] text-muted-foreground">{j.dur}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {tab === 'integrations' && (
                    <div className="flex flex-col divide-y divide-border">
                        {INTEGRATIONS.map(({ name, status, dot, since }) => (
                            <div key={name} className="flex items-center justify-between px-4 py-2.5">
                                <div className="flex items-center gap-3">
                                    <span className="w-2 h-2 rounded-full shrink-0" style={{ background: dot }} />
                                    <div>
                                        <p className="text-[12.5px] font-medium text-foreground">{name}</p>
                                        <p className="text-[11px] text-muted-foreground">{since ?? status}</p>
                                    </div>
                                </div>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-7 px-2.5 text-[11.5px]"
                                >Configure</Button>
                            </div>
                        ))}
                    </div>
                )}

                {tab === 'settings' && (
                    <div className="px-4 py-3 flex flex-col gap-4">
                        <div>
                            <SectionLabel>Notify on events</SectionLabel>
                            <div className="flex flex-col gap-2.5">
                                {([['session','Session started','When a new session opens'],['job','Job completed','When an automated job finishes'],['error','Errors & alerts','On failures or timeouts'],['digest','Daily digest','Summary of activity each morning']] as const)
                                    .map(([key, label, desc]) => (
                                        <div key={key} className="flex items-center justify-between">
                                            <div>
                                                <p className="text-[12.5px] font-medium text-foreground">{label}</p>
                                                <p className="text-[11px] text-muted-foreground">{desc}</p>
                                            </div>
                                            <Toggle on={ev[key]} onChange={() => setEv(p => ({ ...p, [key]: !p[key] }))} />
                                        </div>
                                    ))}
                            </div>
                        </div>
                        <div>
                            <SectionLabel>Deliver via</SectionLabel>
                            <div className="flex items-center gap-2">
                                {(['inapp', 'email', 'slack'] as const).map(k => (
                                    <Button
                                        key={k}
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => setCh(p => ({ ...p, [k]: !p[k] }))}
                                        className={cn(
                                            'h-7 px-3 text-[11.5px] font-medium rounded-full border',
                                            ch[k]
                                                ? 'bg-brand text-primary-foreground border-brand hover:bg-brand-hover'
                                                : 'border-border text-muted-foreground hover:bg-secondary',
                                        )}
                                    >
                                        {k === 'inapp' ? 'In-app' : k.charAt(0).toUpperCase() + k.slice(1)}
                                    </Button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
