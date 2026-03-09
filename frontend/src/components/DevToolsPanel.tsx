import { memo, useState, useRef, useEffect, useCallback, useMemo } from 'react'
import { Terminal, Globe, Trash2, Plug, Square, Play } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge, jobStatusVariant } from '@/ui/badge'
import { Button } from '@/ui/button'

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
    { id: 'j1', name: 'Product price monitor', type: 'Recurring', status: 'Running'   as JobStatus, pct: 62  },
    { id: 'j2', name: 'Competitor scrape',     type: 'One-time',  status: 'Queued'    as JobStatus, pct: 0   },
    { id: 'j3', name: 'Daily news digest',     type: 'Recurring', status: 'Completed' as JobStatus, pct: 100 },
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
        <Button
            variant="ghost"
            size="sm"
            onClick={() => onSelect(id)}
            className={cn(
                'flex items-center gap-1.5 px-3 h-full rounded-none border-b-2 text-[11.5px] font-medium whitespace-nowrap shrink-0',
                activeTab === id
                    ? 'border-blue-500 text-blue-600 hover:text-blue-600 hover:bg-transparent'
                    : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-transparent',
            )}
        >
            {label}
            {badge !== undefined && badge > 0 && (
                <span className={cn(
                    'px-1 py-0.5 text-[9px] font-bold rounded',
                    id === 'console' && hasError ? 'bg-[--color-status-error-bg] text-[--color-status-error]' : 'bg-secondary text-muted-foreground'
                )}>{badge}</span>
            )}
        </Button>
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
        <div className="flex flex-col h-full border-t border-border bg-background overflow-hidden">
            {/* ── Tab bar ── */}
            <div className="flex items-center h-9 px-2 border-b border-border shrink-0 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
                <TabBtn id="console"      label="Console"      badge={errorCount + warnCount} activeTab={tab} hasError={errorCount > 0} onSelect={setTab} />
                <TabBtn id="network"      label="Network"      badge={network.length}          activeTab={tab} hasError={false}          onSelect={setTab} />
                <TabBtn id="jobs"         label="Jobs"                                         activeTab={tab} hasError={false}          onSelect={setTab} />
                <TabBtn id="integrations" label="Integrations"                                 activeTab={tab} hasError={false}          onSelect={setTab} />

                {(tab === 'console' || tab === 'network') && (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={tab === 'console' ? onClearLogs : onClearNetwork}
                        className="ml-auto flex items-center gap-1 px-2 h-6 text-[10.5px] text-muted-foreground hover:text-foreground shrink-0"
                    >
                        <Trash2 size={11} /> Clear
                    </Button>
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
                    <div key={j.id} className="flex items-center gap-3 px-3 py-2.5 border border-border shrink-0" style={{ borderRadius: 8 }}>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1.5">
                                <p className="text-[12px] font-semibold text-foreground truncate">{j.name}</p>
                                <span className="shrink-0 text-[10px] font-medium text-muted-foreground px-1.5 py-0.5 bg-secondary" style={{ borderRadius: 99 }}>{j.type}</span>
                            </div>
                            <div className="h-1 rounded-full overflow-hidden" style={{ background: 'var(--color-progress-track)' }}>
                                <div className="h-full rounded-full transition-all"
                                    style={{ width: `${j.pct}%`, background: j.pct === 100 ? 'var(--color-progress-done)' : 'var(--color-brand)' }} />
                            </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                            <Badge variant={jobStatusVariant(j.status)}>{j.status}</Badge>
                            {j.status === 'Running' ? (
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => setJobs(p => p.map(x => x.id === j.id
                                        ? { ...x, status: 'Stopped' as JobStatus } : x))}
                                    className="w-6 h-6 text-[--color-status-error] hover:bg-[--color-status-error-bg]"
                                    title="Stop"
                                >
                                    <Square size={11} strokeWidth={2.5} />
                                </Button>
                            ) : j.status !== 'Completed' ? (
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => setJobs(p => p.map(x => x.id === j.id
                                        ? { ...x, status: 'Running' as JobStatus } : x))}
                                    className="w-6 h-6 text-[--color-status-live] hover:bg-[--color-status-live-bg]"
                                    title="Run"
                                >
                                    <Play size={11} strokeWidth={2.5} />
                                </Button>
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
                    <div key={intg.id} className="flex items-center justify-between px-4 py-3 border-b border-border shrink-0">
                        <div className="flex items-center gap-3">
                            <div className="flex items-center justify-center w-7 h-7"
                                style={{ borderRadius: 8, background: intg.connected ? 'var(--color-status-live-bg)' : 'var(--color-status-done-bg)' }}>
                                <Plug size={13} strokeWidth={2} style={{ color: intg.connected ? 'var(--color-status-live)' : 'var(--color-status-done)' }} />
                            </div>
                            <div>
                                <p className="text-[12px] font-semibold text-foreground">{intg.name}</p>
                                <p className="text-[10.5px] text-muted-foreground">{intg.desc}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                            {intg.connected && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => flashTrigger(intg.id)}
                                    className={cn(
                                        'h-7 px-2.5 text-[11px] font-medium rounded',
                                        triggerFlash === intg.id
                                            ? 'bg-[--color-status-live] text-white hover:bg-[--color-status-live]'
                                            : 'bg-secondary text-muted-foreground hover:bg-secondary/80'
                                    )}
                                >
                                    {triggerFlash === intg.id ? '✓ Sent' : 'Send page data'}
                                </Button>
                            )}
                            <Button
                                variant="outline"
                                size="sm"
                                className="h-7 px-2.5 text-[11px] font-medium"
                            >
                                {intg.connected ? 'Configure' : 'Connect'}
                            </Button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
})

