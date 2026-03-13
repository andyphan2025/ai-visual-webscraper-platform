import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { NavSidebar } from './NavSidebar'
import { Button } from '@/ui/button'
import { Input } from '@/ui/input'

import { Separator } from '@/ui/separator'
import { cn } from '@/lib/utils'
import { ConfirmModal } from '@/ui/confirm-modal'
import { NewSessionModal } from './NewSessionModal'
import {
    Search, Plus, ExternalLink, Trash2, MoreHorizontal,
    Globe, Clock, ChevronDown, History, LayoutList,
    LayoutGrid,
} from 'lucide-react'

// ─── Types ────────────────────────────────────────────────────────────────────
type SessionStatus = 'active' | 'completed' | 'failed' | 'paused'
type ViewMode = 'list' | 'grid'

interface Session {
    id: string
    title: string
    /** Short description of the user's goal for this session */
    goal: string
    url: string
    /** Brand color for the site favicon swatch */
    brandColor: string
    status: SessionStatus
    createdAt: string
    duration: string
    pagesVisited: number
    /** Number of AI chat turns */
    aiMessages: number
}

// ─── Mock data ────────────────────────────────────────────────────────────────
const MOCK_SESSIONS: Session[] = [
    {
        id: 's1', title: 'Amazon laptop prices',
        goal: 'Extract all laptop listings with price, rating and review count',
        url: 'amazon.com', brandColor: '#f90', status: 'active',
        createdAt: new Date(Date.now() - 1000 * 60 * 8).toISOString(),
        duration: '8m 14s', pagesVisited: 3, aiMessages: 6,
    },
    {
        id: 's2', title: 'HackerNews top stories',
        goal: 'Collect title, author, points and comment count for front-page posts',
        url: 'news.ycombinator.com', brandColor: '#ff6600', status: 'completed',
        createdAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
        duration: '8m 47s', pagesVisited: 14, aiMessages: 12,
    },
    {
        id: 's3', title: 'BestBuy competitor audit',
        goal: 'Compare laptop specs and prices against our catalog, flag discrepancies',
        url: 'bestbuy.com', brandColor: '#0046be', status: 'completed',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
        duration: '12m 5s', pagesVisited: 22, aiMessages: 18,
    },
    {
        id: 's4', title: 'LinkedIn job search',
        goal: 'Find senior frontend engineer roles in NYC posted in the last 7 days',
        url: 'linkedin.com', brandColor: '#0a66c2', status: 'failed',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 9).toISOString(),
        duration: '0m 52s', pagesVisited: 1, aiMessages: 3,
    },
    {
        id: 's5', title: 'Allbirds product catalog',
        goal: 'Capture all shoe models with colours, sizes and pricing',
        url: 'allbirds.com', brandColor: '#2d6a4f', status: 'completed',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
        duration: '6m 21s', pagesVisited: 9, aiMessages: 8,
    },
    {
        id: 's6', title: 'Zillow NYC real-estate',
        goal: 'Monitor new listings under $2M in Manhattan, alert on price drops',
        url: 'zillow.com', brandColor: '#006aff', status: 'paused',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 36).toISOString(),
        duration: '3m 10s', pagesVisited: 5, aiMessages: 5,
    },
    {
        id: 's7', title: 'TechCrunch news digest',
        goal: 'Summarise the top 10 AI articles published today with key takeaways',
        url: 'techcrunch.com', brandColor: '#0ea5e9', status: 'completed',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
        duration: '5m 02s', pagesVisited: 8, aiMessages: 10,
    },
    {
        id: 's8', title: 'Google Maps restaurants',
        goal: 'Find top-rated Italian restaurants in Brooklyn with opening hours',
        url: 'google.com/maps', brandColor: '#ea4335', status: 'completed',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
        duration: '18m 30s', pagesVisited: 32, aiMessages: 22,
    },
    {
        id: 's9', title: 'ProductHunt launches',
        goal: 'Capture all today\'s launches with upvotes, comments and maker info',
        url: 'producthunt.com', brandColor: '#da552f', status: 'completed',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 96).toISOString(),
        duration: '4m 44s', pagesVisited: 6, aiMessages: 7,
    },
]

// ─── Constants ────────────────────────────────────────────────────────────────
const FILTER_TABS: { label: string; value: SessionStatus | 'all' }[] = [
    { label: 'All',       value: 'all'       },
    { label: 'Active',    value: 'active'    },
    { label: 'Completed', value: 'completed' },
    { label: 'Paused',    value: 'paused'    },
    { label: 'Failed',    value: 'failed'    },
]

// ─── Helpers ──────────────────────────────────────────────────────────────────

function relativeTime(iso: string) {
    const s = (Date.now() - new Date(iso).getTime()) / 1000
    if (s < 60)       return 'just now'
    if (s < 3600)     return `${Math.floor(s / 60)}m ago`
    if (s < 86400)    return `${Math.floor(s / 3600)}h ago`
    if (s < 604800)   return `${Math.floor(s / 86400)}d ago`
    return new Date(iso).toLocaleDateString()
}


// ─── Muted site icon (Globe in a soft bg, no brand color) ────────────────────
function SiteIcon({ size = 32 }: { size?: number }) {
    const pad = Math.round(size * 0.28)
    return (
        <div
            className="flex items-center justify-center rounded-lg shrink-0 bg-secondary border border-border"
            style={{ width: size, height: size }}
        >
            <Globe size={size - pad * 2} className="text-muted-foreground" strokeWidth={1.4} />
        </div>
    )
}

// ─── Row action menu (single ⋯ button, confirm before delete) ──────────────────
function RowMenu({ session, onDelete }: { session: Session; onDelete: (id: string) => void }) {
    const navigate = useNavigate()
    const [menuOpen,    setMenuOpen]    = useState(false)
    const [confirmOpen, setConfirmOpen] = useState(false)

    return (
        <>
            <div className="relative">
                <Button
                    variant="ghost" size="icon"
                    title="Options"
                    className="w-7 h-7 text-muted-foreground hover:text-foreground"
                    onClick={e => { e.stopPropagation(); setMenuOpen(v => !v) }}
                >
                    <MoreHorizontal size={13} />
                </Button>

                {menuOpen && (
                    <>
                        <div className="fixed inset-0 z-20" onClick={() => setMenuOpen(false)} />
                        <div className="absolute right-0 top-8 z-30 flex flex-col bg-card border border-border rounded-lg shadow-lg overflow-hidden min-w-[148px] py-1">
                            <Button
                                variant="ghost"
                                className="flex items-center gap-2 w-full px-3 py-2 h-auto text-[12px] text-muted-foreground hover:bg-secondary hover:text-foreground text-left justify-start rounded-none"
                                onClick={() => { navigate('/app'); setMenuOpen(false) }}
                            >
                                <ExternalLink size={12} /> Open session
                            </Button>
                            <Separator className="my-1" />
                            <Button
                                variant="ghost"
                                className="flex items-center gap-2 w-full px-3 py-2 h-auto text-[12px] text-left justify-start rounded-none hover:bg-secondary/60"
                                style={{ color: 'var(--color-status-error)' }}
                                onClick={() => { setMenuOpen(false); setConfirmOpen(true) }}
                            >
                                <Trash2 size={12} /> Delete
                            </Button>
                        </div>
                    </>
                )}
            </div>

            <ConfirmModal
                open={confirmOpen}
                title="Delete session?"
                message={`"${session.title}" will be permanently removed. This cannot be undone.`}
                confirmLabel="Delete"
                onConfirm={() => { onDelete(session.id); setConfirmOpen(false) }}
                onCancel={() => setConfirmOpen(false)}
            />
        </>
    )
}

// Single grid template shared by header + every row
// [icon] [session title] [status] [duration] [time] [menu]
const LIST_GRID = '32px 1fr 100px 80px 80px 32px'

// ─── List row ─────────────────────────────────────────────────────────────────
function SessionListRow({ session, onDelete }: { session: Session; onDelete: (id: string) => void }) {
    const navigate = useNavigate()
    return (
        <div
            className="grid items-center px-6 py-3.5 border-b border-border hover:bg-secondary/30 transition-colors group cursor-pointer"
            style={{ gridTemplateColumns: LIST_GRID, gap: 16 }}
            onClick={() => navigate('/app')}
        >
            {/* Icon */}
            <SiteIcon size={32} />

            {/* Title + goal */}
            <div className="min-w-0">
                <p className="text-[13px] font-semibold text-foreground truncate leading-tight">
                    {session.title}
                </p>
                <p className="text-[11.5px] text-muted-foreground truncate mt-0.5">
                    {session.goal}
                </p>
            </div>

            {/* Status */}
            <span className="text-[11.5px] text-muted-foreground">
                {session.status.charAt(0).toUpperCase() + session.status.slice(1)}
            </span>

            {/* Duration */}
            <span className="flex items-center gap-1 text-[11.5px] text-muted-foreground" title="Duration">
                <Clock size={11} />{session.duration}
            </span>

            {/* Time */}
            <span className="text-[11px] text-muted-foreground text-right">
                {relativeTime(session.createdAt)}
            </span>

            {/* Actions */}
            <div
                className="flex items-center justify-end"
                onClick={e => e.stopPropagation()}
            >
                <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <RowMenu session={session} onDelete={onDelete} />
                </div>
            </div>
        </div>
    )
}

// ─── Grid card ────────────────────────────────────────────────────────────────
function SessionGridCard({ session, onDelete }: { session: Session; onDelete: (id: string) => void }) {
    const navigate = useNavigate()
    return (
        <div
            className="flex flex-col rounded-xl border border-border bg-card hover:shadow-md transition-all cursor-pointer overflow-hidden group"
            style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}
            onClick={() => navigate('/app')}
        >
            <div className="flex items-start justify-between p-4 pb-2 gap-3">
                <SiteIcon size={36} />
                <div className="flex items-center gap-1.5 shrink-0 mt-0.5" onClick={e => e.stopPropagation()}>
                    <span className="text-[11px] text-muted-foreground">
                        {session.status.charAt(0).toUpperCase() + session.status.slice(1)}
                    </span>
                    <RowMenu session={session} onDelete={onDelete} />
                </div>
            </div>

            {/* Content */}
            <div className="px-4 pb-3 flex-1 flex flex-col gap-1.5">
                <p className="text-[13.5px] font-semibold text-foreground leading-snug line-clamp-1">
                    {session.title}
                </p>
                <p className="text-[11.5px] text-muted-foreground leading-relaxed line-clamp-2">
                    {session.goal}
                </p>
                <div className="flex items-center gap-1 mt-0.5">
                    <Globe size={10} className="text-muted-foreground shrink-0" />
                    <span className="text-[10.5px] text-muted-foreground truncate">{session.url}</span>
                </div>
            </div>

            {/* Stats footer */}
            <div className="flex items-center justify-between px-4 py-2.5 border-t border-border bg-secondary/20">
                <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                    <span className="flex items-center gap-1" title="Duration">
                        <Clock size={10} />{session.duration}
                    </span>
                </div>
                <span className="text-[10.5px] text-muted-foreground">
                    {relativeTime(session.createdAt)}
                </span>
            </div>
        </div>
    )
}


// ─── Page ─────────────────────────────────────────────────────────────────────
export default function SessionHistoryPage() {


    const [navCollapsed, setNavCollapsed]     = useState(true)
    const [notifOpen,    setNotifOpen]        = useState(false)
    const [search,       setSearch]           = useState('')
    const [filterStatus, setFilterStatus]     = useState<SessionStatus | 'all'>('all')
    const [sortNewest,   setSortNewest]       = useState(true)
    const [viewMode,     setViewMode]         = useState<ViewMode>('list')
    const [sessions,     setSessions]         = useState<Session[]>(MOCK_SESSIONS)
    const [newSessionOpen, setNewSessionOpen] = useState(false)

    const filtered = useMemo(() => {
        let list = sessions
        if (filterStatus !== 'all') list = list.filter(s => s.status === filterStatus)
        if (search.trim()) {
            const q = search.toLowerCase()
            list = list.filter(s =>
                s.title.toLowerCase().includes(q) ||
                s.goal.toLowerCase().includes(q) ||
                s.url.toLowerCase().includes(q)
            )
        }
        return [...list].sort((a, b) => {
            const d = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
            return sortNewest ? -d : d
        })
    }, [sessions, filterStatus, search, sortNewest])

    const statusCounts = useMemo(() => {
        const c: Record<string, number> = { all: sessions.length }
        sessions.forEach(s => { c[s.status] = (c[s.status] ?? 0) + 1 })
        return c
    }, [sessions])

    const handleDelete = (id: string) => setSessions(prev => prev.filter(s => s.id !== id))

    return (
        <div className="flex h-screen w-screen overflow-hidden" style={{ background: '#f5f5f5' }}>
            <NavSidebar
                activeNavId="history"
                collapsed={navCollapsed}
                onToggle={() => setNavCollapsed(v => !v)}
                notifOpen={notifOpen}
                onNotifOpen={() => setNotifOpen(v => !v)}
            />

            <div className="flex flex-col flex-1 overflow-hidden p-3">
                <div
                    className="flex flex-col flex-1 overflow-hidden rounded-xl border border-border bg-background"
                    style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.08), 0 1px 4px rgba(0,0,0,0.04)' }}
                >
                    {/* ── Header ── */}
                    <div className="flex items-start justify-between px-5 pt-4 pb-3 border-b border-border shrink-0">
                        <div>
                            <h1 className="text-[16px] font-semibold text-foreground">Session History</h1>
                            <p className="text-[12px] text-muted-foreground mt-0.5">
                                {sessions.length} sessions · {statusCounts['active'] ?? 0} currently active
                            </p>
                        </div>
                        {/* New Session button */}
                        <div className="flex items-center gap-2">
                            <Button
                                size="sm"
                                className="flex items-center gap-1.5 h-8 px-3 text-[12.5px]"
                                onClick={() => setNewSessionOpen(true)}
                            >
                                <Plus size={13} /> New Session
                            </Button>
                        </div>
                    </div>

                    {/* ── Toolbar ── */}
                    <div className="flex items-center gap-2 px-5 py-2 border-b border-border shrink-0">

                        {/* Search */}
                        <div className="relative w-56">
                            <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                            <Input
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder="Search sessions or goals…"
                                className="pl-8 h-8 text-[12px]"
                            />
                        </div>

                        {/* Status filter pills */}
                        <div className="flex items-center gap-0.5 overflow-x-auto ml-1" style={{ scrollbarWidth: 'none' }}>
                            {FILTER_TABS.map(tab => (
                                <Button
                                        key={tab.value}
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => setFilterStatus(tab.value)}
                                        style={{ transition: 'background-color 150ms ease' }}
                                        className={cn(
                                            'flex items-center gap-1.5 px-2.5 h-7 rounded-md text-[11.5px] font-medium whitespace-nowrap',
                                            filterStatus === tab.value
                                                ? 'bg-foreground text-background hover:bg-foreground hover:text-background'
                                                : 'text-muted-foreground hover:bg-transparent hover:text-muted-foreground',
                                        )}
                                    >
                                        <span style={{ transition: 'none' }}>{tab.label}</span>
                                        {statusCounts[tab.value] !== undefined && (
                                            <span className={cn(
                                                'text-[10px] font-bold px-1 rounded-sm',
                                                filterStatus === tab.value ? 'bg-background/20 text-background' : 'bg-secondary text-muted-foreground'
                                            )}>
                                                {statusCounts[tab.value]}
                                            </span>
                                        )}
                                    </Button>
                            ))}
                        </div>

                        {/* Right-side controls */}
                        <div className="ml-auto flex items-center gap-1.5 shrink-0">
                            {/* Sort */}
                            <Button
                                variant="ghost" size="sm"
                                className="flex items-center gap-1 h-7 px-2.5 text-[11.5px] text-muted-foreground hover:text-foreground"
                                onClick={() => setSortNewest(v => !v)}
                            >
                                {sortNewest ? 'Newest' : 'Oldest'}
                                <ChevronDown size={11} className={cn('transition-transform', !sortNewest && 'rotate-180')} />
                            </Button>

                            <Separator orientation="vertical" className="h-5" />

                            {/* View toggle */}
                            <div className="flex items-center rounded-md border border-border overflow-hidden">
                                {(['list', 'grid'] as ViewMode[]).map(mode => (
                                    <Button
                                        key={mode}
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => setViewMode(mode)}
                                        className={cn(
                                            'w-7 h-7 rounded-none transition-colors',
                                            viewMode === mode
                                                ? 'bg-foreground text-background hover:bg-foreground'
                                                : 'text-muted-foreground hover:bg-secondary',
                                        )}
                                        title={mode === 'list' ? 'List view' : 'Grid view'}
                                    >
                                        {mode === 'list' ? <LayoutList size={13} /> : <LayoutGrid size={13} />}
                                    </Button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* ── Content ── */}
                    <div className="flex-1 overflow-y-auto">
                        {filtered.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full gap-3 text-muted-foreground">
                                <History size={38} strokeWidth={1.2} />
                                <div className="text-center">
                                    <p className="text-[14px] font-semibold text-foreground">No sessions found</p>
                                    <p className="text-[12px] mt-1 text-muted-foreground">
                                        {search ? 'Try a different search term' : 'Start your first session'}
                                    </p>
                                </div>
                                <Button
                                    size="sm"
                                    className="mt-1 h-8 px-3 text-[12px] flex items-center gap-1.5"
                                    onClick={() => setNewSessionOpen(true)}
                                >
                                    <Plus size={13} /> New Session
                                </Button>
                            </div>
                        ) : viewMode === 'list' ? (
                            /* ── List header ── */
                            <>
                                <div
                                    className="grid items-center px-6 py-2 border-b border-border bg-secondary/20 sticky top-0"
                                    style={{ gridTemplateColumns: LIST_GRID, gap: 16 }}
                                >
                                    <span />
                                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Session</span>
                                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Status</span>
                                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Duration</span>
                                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground text-right">Time</span>
                                    <span />
                                </div>
                                {filtered.map(s => (
                                    <SessionListRow key={s.id} session={s} onDelete={handleDelete} />
                                ))}
                            </>
                        ) : (
                            /* ── Grid ── */
                            <div className="grid grid-cols-2 xl:grid-cols-3 gap-3 p-4">
                                {filtered.map(s => (
                                    <SessionGridCard key={s.id} session={s} onDelete={handleDelete} />
                                ))}
                            </div>
                        )}
                    </div>

                    {/* ── Footer ── */}
                    {filtered.length > 0 && (
                        <div className="flex items-center px-5 py-2 border-t border-border shrink-0 bg-secondary/10">
                            <span className="text-[11px] text-muted-foreground">
                                <span className="font-semibold text-foreground">{filtered.length}</span>
                                {' '}of {sessions.length} sessions
                            </span>
                        </div>
                    )}
                </div>
            </div>

            {/* ── New session modal ── */}
            <NewSessionModal
                open={newSessionOpen}
                onClose={() => setNewSessionOpen(false)}
            />
        </div>
    )

}
