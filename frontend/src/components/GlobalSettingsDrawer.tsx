import { useState, useRef } from 'react'
import { Plug, Briefcase, SlidersHorizontal, ChevronDown } from 'lucide-react'

// ── Toggle switch ──
function Toggle({ on, onChange }: { on: boolean; onChange: () => void }) {
    return (
        <div onClick={onChange} className="shrink-0 cursor-pointer" style={{
            width: 32, height: 18, borderRadius: 999,
            background: on ? '#0D0C22' : '#d4d4d8', position: 'relative',
        }}>
            <div style={{
                position: 'absolute', top: 2, left: on ? 16 : 2,
                width: 14, height: 14, borderRadius: '50%', background: '#fff',
                boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                transition: 'left 0.15s ease',
            }} />
        </div>
    )
}

const TABS = [
    { id: 'jobs',         label: 'Jobs',         icon: Briefcase },
    { id: 'integrations', label: 'Integrations', icon: Plug },
    { id: 'settings',     label: 'Settings',     icon: SlidersHorizontal },
] as const
type TabId = typeof TABS[number]['id']

const JOBS = [
    { name: 'Product price monitor', type: 'Recurring', status: 'Running',   pct: 62,  dur: '4m 21s', sc: '#16a34a', sb: '#f0fdf4', since: 'Started Mar 7, 09:12' },
    { name: 'Competitor scrape',     type: 'One-time',  status: 'Queued',    pct: 0,   dur: '—',      sc: '#b45309', sb: '#fefce8', since: 'Queued Mar 7, 13:45'  },
    { name: 'Daily news digest',     type: 'Recurring', status: 'Completed', pct: 100, dur: '1m 08s', sc: '#71717a', sb: '#f4f4f5', since: 'Started Mar 7, 06:00' },
]
const INTEGRATIONS = [
    { name: 'Slack',   status: 'Connected',  dot: '#22c55e', since: 'Connected Mar 1, 2025' },
    { name: 'Webhook', status: 'Not set up', dot: '#d4d4d8', since: null },
    { name: 'Zapier',  status: 'Not set up', dot: '#d4d4d8', since: null },
]

export function GlobalSettingsDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
    const [tab, setTab] = useState<TabId>('jobs')
    const [ev, setEv] = useState({ session: true, job: true, error: false, digest: false })
    const [ch, setCh] = useState({ inapp: true, email: false, slack: false })
    const [drawerHeight, setDrawerHeight] = useState(320)
    const dragRef = useRef<{ startY: number; startH: number } | null>(null)

    const onDragStart = (e: React.MouseEvent) => {
        dragRef.current = { startY: e.clientY, startH: drawerHeight }
        const onMove = (mv: MouseEvent) => {
            if (!dragRef.current) return
            const delta = dragRef.current.startY - mv.clientY
            setDrawerHeight(Math.min(600, Math.max(160, dragRef.current.startH + delta)))
        }
        const onUp = () => {
            dragRef.current = null
            window.removeEventListener('mousemove', onMove)
            window.removeEventListener('mouseup', onUp)
        }
        window.addEventListener('mousemove', onMove)
        window.addEventListener('mouseup', onUp)
    }

    return (
        <div
            className="absolute bottom-0 left-0 right-0 z-50 flex flex-col overflow-hidden"
            style={{
                background: '#fff',
                borderTop: '1px solid #e5e5e5',
                borderRadius: '10px 10px 0 0',
                boxShadow: '0 -8px 40px rgba(0,0,0,0.12)',
                height: open ? drawerHeight : 0,
                transition: dragRef.current ? 'none' : 'height 0.25s cubic-bezier(0.4,0,0.2,1)',
                pointerEvents: open ? 'auto' : 'none',
            }}
        >
            {/* Drag handle */}
            <div
                onMouseDown={onDragStart}
                className="shrink-0 flex items-center justify-center cursor-row-resize select-none"
                style={{ height: 16, paddingTop: 6 }}
            >
                <div style={{ width: 36, height: 4, borderRadius: 99, background: '#e4e4e7' }} />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between shrink-0 px-4 border-b" style={{ height: 40, borderColor: '#f0f0f0' }}>
                <div className="flex items-center gap-0.5">
                    {TABS.map(({ id, label, icon: Icon }) => (
                        <button key={id} onClick={() => setTab(id)}
                            className="flex items-center gap-1.5 px-2.5 h-7 text-[12px] font-medium transition-all"
                            style={{ borderRadius: 6, background: tab === id ? '#f4f4f5' : 'transparent', color: tab === id ? '#111' : '#999' }}
                        >
                            <Icon size={12} strokeWidth={2} />{label}
                        </button>
                    ))}
                </div>
                <button onClick={onClose} className="flex items-center justify-center w-6 h-6 hover:bg-zinc-100 transition-all" style={{ borderRadius: 6 }}>
                    <ChevronDown size={14} className="text-zinc-400" strokeWidth={2} />
                </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: 'none' }}>

                {tab === 'jobs' && (
                    <div className="flex flex-col gap-2 p-3">
                        {JOBS.map(j => (
                            <div key={j.name} className="flex items-center gap-3 px-3 py-2.5 border border-zinc-100" style={{ borderRadius: 8 }}>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1.5">
                                        <p className="text-[12.5px] font-semibold text-zinc-800 truncate">{j.name}</p>
                                        <span className="shrink-0 text-[10px] font-medium text-zinc-400 px-1.5 py-0.5 bg-zinc-100" style={{ borderRadius: 99 }}>{j.type}</span>
                                    </div>
                                    <div className="h-1 rounded-full overflow-hidden mb-1.5" style={{ background: '#f0f0f0' }}>
                                        <div className="h-full rounded-full" style={{ width: `${j.pct}%`, background: j.pct === 100 ? '#d4d4d8' : '#0D0C22', transition: 'width 0.4s' }} />
                                    </div>
                                    <p className="text-[10.5px] text-zinc-400">{j.since}</p>
                                </div>
                                <div className="flex flex-col items-end gap-1 shrink-0">
                                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full" style={{ color: j.sc, background: j.sb }}>{j.status}</span>
                                    <span className="text-[10.5px] text-zinc-400">{j.dur}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {tab === 'integrations' && (
                    <div className="flex flex-col divide-y divide-zinc-50">
                        {INTEGRATIONS.map(({ name, status, dot, since }) => (
                            <div key={name} className="flex items-center justify-between px-4 py-2.5">
                                <div className="flex items-center gap-3">
                                    <span className="w-2 h-2 rounded-full shrink-0" style={{ background: dot }} />
                                    <div>
                                        <p className="text-[12.5px] font-medium text-zinc-800">{name}</p>
                                        <p className="text-[11px] text-zinc-400">{since ?? status}</p>
                                    </div>
                                </div>
                                <button className="text-[11.5px] font-medium text-zinc-500 px-2.5 h-7 border border-zinc-200 hover:bg-zinc-50 transition-all" style={{ borderRadius: 6 }}>Configure</button>
                            </div>
                        ))}
                    </div>
                )}

                {tab === 'settings' && (
                    <div className="px-4 py-3 flex flex-col gap-4">
                        <div>
                            <p className="text-[10.5px] font-semibold text-zinc-400 uppercase tracking-wider mb-2">Notify on events</p>
                            <div className="flex flex-col gap-2.5">
                                {([['session','Session started','When a new session opens'],['job','Job completed','When an automated job finishes'],['error','Errors & alerts','On failures or timeouts'],['digest','Daily digest','Summary of activity each morning']] as const)
                                    .map(([key, label, desc]) => (
                                        <div key={key} className="flex items-center justify-between">
                                            <div><p className="text-[12.5px] font-medium text-zinc-800">{label}</p><p className="text-[11px] text-zinc-400">{desc}</p></div>
                                            <Toggle on={ev[key]} onChange={() => setEv(p => ({ ...p, [key]: !p[key] }))} />
                                        </div>
                                    ))}
                            </div>
                        </div>
                        <div>
                            <p className="text-[10.5px] font-semibold text-zinc-400 uppercase tracking-wider mb-2">Deliver via</p>
                            <div className="flex items-center gap-2">
                                {(['inapp', 'email', 'slack'] as const).map(k => (
                                    <button key={k} onClick={() => setCh(p => ({ ...p, [k]: !p[k] }))}
                                        className="px-3 h-7 text-[12px] font-medium border transition-all"
                                        style={{ borderRadius: 6, background: ch[k] ? '#0D0C22' : '#fff', color: ch[k] ? '#fff' : '#666', borderColor: ch[k] ? '#0D0C22' : '#e0e0e0' }}
                                    >{k === 'inapp' ? 'In-app' : k.charAt(0).toUpperCase() + k.slice(1)}</button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
