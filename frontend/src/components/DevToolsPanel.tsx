import { useState, useRef, useEffect, memo, useMemo, useCallback } from 'react'
import { Globe, Terminal, Trash2, Plug, Play, Square } from 'lucide-react'
import { cn } from '@/lib/utils'

// ─── Types ────────────────────────────────────────────────────────────────────
export type LogLevel = 'log' | 'warn' | 'error' | 'info'
export interface ConsoleEntry { id: number; level: LogLevel; args: string[]; time: string }

export type ReqStatus = 'pending' | 'done' | 'failed'
export interface NetworkEntry {
    id: number; method: string; url: string
    status?: number; durationMs?: number; reqStatus: ReqStatus
}

// ─── Mock Jobs + Integrations ─────────────────────────────────────────────────
type JobStatus = 'Running' | 'Queued' | 'Completed' | 'Stopped'
const JOBS_INITIAL = [
    { id: 'j1', name: 'Product price monitor', type: 'Recurring', status: 'Running'   as JobStatus, pct: 62,  sc: '#16a34a', sb: '#f0fdf4' },
    { id: 'j2', name: 'Competitor scrape',     type: 'One-time',  status: 'Queued'    as JobStatus, pct: 0,   sc: '#b45309', sb: '#fefce8' },
    { id: 'j3', name: 'Daily news digest',     type: 'Recurring', status: 'Completed' as JobStatus, pct: 100, sc: '#71717a', sb: '#f4f4f5' },
]
const INTEGRATIONS_INITIAL = [
    { id: 'slack',   name: 'Slack',   connected: true,  desc: 'Connected Mar 1, 2025'    },
    { id: 'webhook', name: 'Webhook', connected: false, desc: 'Send data to a custom URL' },
    { id: 'zapier',  name: 'Zapier',  connected: false, desc: 'Automate with Zapier flows' },
]

// ─── Log level colours ────────────────────────────────────────────────────────
const LEVEL_STYLE: Record<LogLevel, { row: string; badge: string }> = {
    log:   { row: '',                                              badge: 'text-zinc-400'  },
    info:  { row: 'bg-blue-50/60',                                badge: 'text-blue-500'  },
    warn:  { row: 'bg-amber-50/80 border-l-2 border-amber-400',  badge: 'text-amber-500' },
    error: { row: 'bg-red-50/80   border-l-2 border-red-400',    badge: 'text-red-500'   },
}

// ─── DevToolsPanel ────────────────────────────────────────────────────────────
type Tab = 'console' | 'network' | 'jobs' | 'integrations'

interface Props {
    logs: ConsoleEntry[]
    network: NetworkEntry[]
    onClearLogs: () => void
    onClearNetwork: () => void
}

// ─── Tab button (stable component outside parent) ────────────────────────────
interface TabBtnProps {
    id: Tab
    label: string
    badge?: number
    activeTab: Tab
    hasError: boolean
    onSelect: (id: Tab) => void
}
const TabBtn = memo(function TabBtn({ id, label, badge, activeTab, hasError, onSelect }: TabBtnProps) {
    return (
        <button
            onClick={() => onSelect(id)}
            className={cn(
                'flex items-center gap-1.5 px-3 h-full text-[11.5px] font-medium border-b-2 transition-colors whitespace-nowrap shrink-0',
                activeTab === id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-zinc-500 hover:text-zinc-700',
            )}
        >
            {label}
            {badge !== undefined && badge > 0 && (
                <span className={cn(
                    'px-1 py-0.5 text-[9px] font-bold rounded',
                    id === 'console' && hasError ? 'bg-red-100 text-red-600' : 'bg-zinc-100 text-zinc-500'
                )}>{badge}</span>
            )}
        </button>
    )
})

export const DevToolsPanel = memo(function DevToolsPanel({
    logs, network, onClearLogs, onClearNetwork,
}: Props) {
    const [tab, setTab] = useState<Tab>('console')
    const logsEndRef = useRef<HTMLDivElement>(null)

    const [jobs, setJobs] = useState(JOBS_INITIAL)
    const [integrations] = useState(INTEGRATIONS_INITIAL)
    const [triggerFlash, setTriggerFlash] = useState<string | null>(null)

    const errorCount = useMemo(() => logs.filter(l => l.level === 'error').length, [logs])
    const warnCount  = useMemo(() => logs.filter(l => l.level === 'warn').length,  [logs])

    // Auto-scroll console to bottom on new log
    useEffect(() => {
        if (tab === 'console') logsEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [logs, tab])

    const flashTrigger = useCallback((id: string) => {
        setTriggerFlash(id)
        setTimeout(() => setTriggerFlash(null), 1200)
    }, [])

    return (
        <div className="flex flex-col h-full border-t border-zinc-200 bg-white overflow-hidden">
            {/* ── Tab bar ── */}
            <div className="flex items-center h-9 px-2 border-b border-zinc-100 shrink-0 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
                <TabBtn id="console"      label="Console"      badge={errorCount + warnCount} activeTab={tab} hasError={errorCount > 0} onSelect={setTab} />
                <TabBtn id="network"      label="Network"      badge={network.length}          activeTab={tab} hasError={false}          onSelect={setTab} />
                <TabBtn id="jobs"         label="Jobs"                                         activeTab={tab} hasError={false}          onSelect={setTab} />
                <TabBtn id="integrations" label="Integrations"                                 activeTab={tab} hasError={false}          onSelect={setTab} />

                {(tab === 'console' || tab === 'network') && (
                    <button
                        onClick={tab === 'console' ? onClearLogs : onClearNetwork}
                        className="ml-auto flex items-center gap-1 px-2 py-1 text-[10.5px] text-zinc-400 hover:text-zinc-600 transition-colors shrink-0"
                    >
                        <Trash2 size={11} /> Clear
                    </button>
                )}
            </div>

            {/* ── Console — always mounted, show/hide via CSS ── */}
            <div
                className="flex-1 overflow-y-auto text-[11px] font-mono flex-col"
                style={{ display: tab === 'console' ? 'flex' : 'none', scrollbarWidth: 'thin' }}
            >
                {logs.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full gap-2 text-zinc-400">
                        <Terminal size={20} strokeWidth={1.5} />
                        <p className="text-[11.5px]">No console messages</p>
                    </div>
                ) : logs.map(entry => (
                    <div key={entry.id} className={cn('flex gap-2 px-3 py-[3px] items-baseline', LEVEL_STYLE[entry.level].row)}>
                        <span className={cn('shrink-0 uppercase text-[9px] font-bold tracking-wider w-8', LEVEL_STYLE[entry.level].badge)}>
                            {entry.level}
                        </span>
                        <span className="text-zinc-700 break-all whitespace-pre-wrap leading-relaxed flex-1">
                            {entry.args.join(' ')}
                        </span>
                        <span className="shrink-0 text-zinc-300 text-[9.5px] ml-auto">{entry.time}</span>
                    </div>
                ))}
                <div ref={logsEndRef} />
            </div>

            {/* ── Network ── */}
            <div
                className="flex-1 overflow-y-auto text-[11px] font-mono flex-col"
                style={{ display: tab === 'network' ? 'flex' : 'none', scrollbarWidth: 'thin' }}
            >
                {network.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full gap-2 text-zinc-400">
                        <Globe size={20} strokeWidth={1.5} />
                        <p className="text-[11.5px]">No network requests</p>
                    </div>
                ) : (
                    <>
                        <div className="sticky top-0 flex gap-2 px-3 py-1 bg-zinc-50 border-b border-zinc-100 text-[10px] font-semibold text-zinc-400 uppercase tracking-wider shrink-0">
                            <span className="w-12">Method</span>
                            <span className="w-12">Status</span>
                            <span className="flex-1">URL</span>
                            <span className="w-14 text-right">Time</span>
                        </div>
                        {network.map(req => (
                            <div key={req.id}
                                className={cn('flex gap-2 px-3 py-[4px] items-center border-b border-zinc-50',
                                    req.reqStatus === 'failed' ? 'bg-red-50/70 text-red-600' : 'hover:bg-zinc-50'
                                )}
                            >
                                <span className="w-12 font-semibold text-[10px] text-blue-600 shrink-0">{req.method}</span>
                                <span className={cn('w-12 shrink-0 text-[10px] font-medium',
                                    !req.status       ? 'text-zinc-400'    :
                                    req.status < 300  ? 'text-emerald-600' :
                                    req.status < 400  ? 'text-amber-500'   : 'text-red-500'
                                )}>
                                    {req.status ?? (req.reqStatus === 'pending' ? '…' : '—')}
                                </span>
                                <span className="flex-1 text-zinc-600 truncate">{req.url}</span>
                                <span className="w-14 text-right text-zinc-400 shrink-0">
                                    {req.durationMs != null ? `${req.durationMs}ms` : '—'}
                                </span>
                            </div>
                        ))}
                    </>
                )}
            </div>

            {/* ── Jobs ── */}
            <div
                className="flex-1 overflow-y-auto p-3 flex-col gap-2"
                style={{ display: tab === 'jobs' ? 'flex' : 'none', scrollbarWidth: 'thin' }}
            >
                {jobs.map(j => (
                    <div key={j.id} className="flex items-center gap-3 px-3 py-2.5 border border-zinc-100 shrink-0" style={{ borderRadius: 8 }}>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1.5">
                                <p className="text-[12px] font-semibold text-zinc-800 truncate">{j.name}</p>
                                <span className="shrink-0 text-[10px] font-medium text-zinc-400 px-1.5 py-0.5 bg-zinc-100" style={{ borderRadius: 99 }}>{j.type}</span>
                            </div>
                            <div className="h-1 rounded-full overflow-hidden" style={{ background: '#f0f0f0' }}>
                                <div className="h-full rounded-full transition-all"
                                    style={{ width: `${j.pct}%`, background: j.pct === 100 ? '#d4d4d8' : '#0D0C22' }} />
                            </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full" style={{ color: j.sc, background: j.sb }}>{j.status}</span>
                            {j.status === 'Running' ? (
                                <button
                                    onClick={() => setJobs(p => p.map(x => x.id === j.id
                                        ? { ...x, status: 'Stopped' as JobStatus, sc: '#71717a', sb: '#f4f4f5' } : x))}
                                    className="flex items-center justify-center w-6 h-6 rounded hover:bg-red-50 text-red-400 transition-colors" title="Stop"
                                ><Square size={11} strokeWidth={2.5} /></button>
                            ) : j.status !== 'Completed' ? (
                                <button
                                    onClick={() => setJobs(p => p.map(x => x.id === j.id
                                        ? { ...x, status: 'Running' as JobStatus, sc: '#16a34a', sb: '#f0fdf4' } : x))}
                                    className="flex items-center justify-center w-6 h-6 rounded hover:bg-emerald-50 text-emerald-500 transition-colors" title="Run"
                                ><Play size={11} strokeWidth={2.5} /></button>
                            ) : null}
                        </div>
                    </div>
                ))}
            </div>

            {/* ── Integrations ── */}
            <div
                className="flex-1 overflow-y-auto flex-col"
                style={{ display: tab === 'integrations' ? 'flex' : 'none', scrollbarWidth: 'thin' }}
            >
                {integrations.map(intg => (
                    <div key={intg.id} className="flex items-center justify-between px-4 py-3 border-b border-zinc-50 shrink-0">
                        <div className="flex items-center gap-3">
                            <div className="flex items-center justify-center w-7 h-7"
                                style={{ borderRadius: 8, background: intg.connected ? '#f0fdf4' : '#f4f4f5' }}>
                                <Plug size={13} strokeWidth={2} style={{ color: intg.connected ? '#16a34a' : '#a1a1aa' }} />
                            </div>
                            <div>
                                <p className="text-[12px] font-semibold text-zinc-800">{intg.name}</p>
                                <p className="text-[10.5px] text-zinc-400">{intg.desc}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                            {intg.connected && (
                                <button
                                    onClick={() => flashTrigger(intg.id)}
                                    className={cn(
                                        'flex items-center gap-1 px-2.5 h-7 text-[11px] font-medium rounded transition-all',
                                        triggerFlash === intg.id
                                            ? 'bg-emerald-500 text-white'
                                            : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                                    )}
                                >
                                    {triggerFlash === intg.id ? '✓ Sent' : 'Send page data'}
                                </button>
                            )}
                            <button className="flex items-center gap-1 px-2.5 h-7 text-[11px] font-medium border border-zinc-200 rounded hover:bg-zinc-50 transition-all text-zinc-500">
                                {intg.connected ? 'Configure' : 'Connect'}
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
})

