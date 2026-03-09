import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { BrowserView } from './BrowserView'
import { ChatInterface } from './ChatInterface'
import { GlobalSettingsDrawer } from './GlobalSettingsDrawer'
import { NotificationPopover, NOTIFS } from './NotificationPopover'
import { Logo } from './Logo'
import { Button } from '@/ui/button'
import { cn } from '@/lib/utils'
import {
    Settings, History, ChevronLeft, ChevronRight,
    Home, HelpCircle, MonitorPlay, Layers, Bell,
} from 'lucide-react'

// ─── Nav items ────────────────────────────────────────────────────────────────
const NAV_TOP = [
    { icon: Home,        label: 'Home',          id: 'home'     },
    { icon: MonitorPlay, label: 'Live Session',   id: 'session'  },
    { icon: History,     label: 'Past Sessions',  id: 'history'  },
    { icon: Layers,      label: 'Templates',      id: 'templates'},
]
const NAV_BOTTOM = [
    { icon: HelpCircle, label: 'Help',     id: 'help',     action: true },
    { icon: Settings,   label: 'Settings', id: 'settings', action: true },
]

// ─── Vertical drag handle ─────────────────────────────────────────────────────
function DragHandle({ onMouseDown }: { onMouseDown: (e: React.MouseEvent) => void }) {
    const [hover, setHover] = useState(false)
    return (
        <div
            className="relative w-1.5 shrink-0 flex items-center justify-center cursor-col-resize z-10 bg-secondary transition-colors"
            style={{ background: hover ? 'var(--color-border)' : 'var(--color-secondary)' }}
            onMouseDown={onMouseDown}
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
        >
            <div
                className="h-10 w-1 rounded-full transition-all"
                style={{ background: hover ? 'var(--color-muted-foreground)' : 'var(--color-border)' }}
            />
        </div>
    )
}

// ─── Navigation sidebar ───────────────────────────────────────────────────────
function NavSidebar({
    collapsed, onToggle, onSettingsOpen, onNotifOpen, notifOpen,
}: {
    collapsed: boolean
    onToggle: () => void
    onSettingsOpen: () => void
    onNotifOpen: () => void
    notifOpen: boolean
}) {
    const navigate = useNavigate()
    const [active, setActive] = useState('session')
    const bellRef = useRef<HTMLButtonElement>(null)

    // Shared layout constants — every row uses these so logo & icons are on the same column
    const PL = 14    // padding-left (px)
    const PR = 10    // padding-right (px)
    const IW = 22    // icon cell width (px)
    const GAP = 11   // gap between icon and label (px)

    const NavItem = ({ icon: Icon, label, id, action }: { icon: React.ElementType; label: string; id: string; action?: boolean }) => {
        const isActive = !action && active === id
        return (
            <Button
                variant="ghost"
                onClick={() => {
                    if (!action) setActive(id)
                    if (id === 'home') navigate('/')
                    if (id === 'settings') onSettingsOpen()
                }}
                title={collapsed ? label : undefined}
                className={cn(
                    'flex items-center w-full h-10 justify-start gap-0 hover:bg-secondary',
                    isActive ? 'bg-secondary text-foreground' : 'text-muted-foreground',
                )}
                style={{
                    borderRadius: 6,
                    paddingLeft: PL, paddingRight: PR, gap: GAP,
                }}
            >
                <span className="flex items-center justify-center shrink-0" style={{ width: IW }}>
                    <Icon size={17} />
                </span>
                {!collapsed && <span className="text-[13.5px] font-medium truncate">{label}</span>}
                {isActive && !collapsed && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-muted-foreground shrink-0" />}
            </Button>
        )
    }

    return (
        <aside
            className="flex flex-col shrink-0 h-full transition-all duration-200 ease-in-out overflow-hidden bg-background border-r border-border"
            style={{ width: collapsed ? 52 : 220, boxShadow: '2px 0 12px rgba(0,0,0,0.06)' }}
        >
            {/* Brand */}
            <div
                className="flex items-center shrink-0 border-b border-border"
                style={{ height: 48, paddingLeft: PL, paddingRight: PR, gap: GAP }}
            >
                <span className="flex items-center justify-center shrink-0" style={{ width: IW }}>
                    <Logo size={22} showName={!collapsed} nameSizePx={14.5} className='w-full' />
                </span>
            </div>

            {/* Top nav */}
            <nav className="flex flex-col gap-0.5 py-2 flex-1 overflow-y-auto">
                {NAV_TOP.map(item => <NavItem key={item.id} {...item} />)}
            </nav>

            {/* Bottom nav */}
            <div className="flex flex-col gap-0.5 py-2 border-t border-border relative">
                {NAV_BOTTOM.map(item => <NavItem key={item.id} {...item} />)}

                {/* Bell — notifications */}
                <div className="relative">
                    <Button
                        ref={bellRef}
                        variant="ghost"
                        onClick={onNotifOpen}
                        title={collapsed ? 'Notifications' : undefined}
                        className={cn(
                            'flex items-center w-full h-10 justify-start hover:bg-secondary',
                            notifOpen ? 'bg-secondary text-foreground' : 'text-muted-foreground',
                        )}
                        style={{ borderRadius: 6, paddingLeft: PL, paddingRight: PR, gap: GAP }}
                    >
                        <span className="relative flex items-center justify-center shrink-0" style={{ width: IW }}>
                            <Bell size={17} />
                            {NOTIFS.some(n => n.unread) && (
                                <span className="absolute -top-1 -right-0.5 w-2 h-2 rounded-full border-2 border-background" style={{ background: 'var(--color-info)' }} />
                            )}
                        </span>
                        {!collapsed && <span className="text-[13.5px] font-medium truncate">Notifications</span>}
                    </Button>

                    <NotificationPopover
                        open={notifOpen}
                        onClose={onNotifOpen}
                        anchorRef={bellRef as React.RefObject<HTMLElement | null>}
                    />
                </div>

                {/* Collapse toggle */}
                <Button
                    variant="ghost"
                    onClick={onToggle}
                    className="flex items-center w-full mt-0.5 h-9 justify-start text-muted-foreground hover:bg-secondary hover:text-foreground"
                    style={{ borderRadius: 6, paddingLeft: PL, paddingRight: PR, gap: GAP }}
                    title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                >
                    <span className="flex items-center justify-center shrink-0" style={{ width: IW }}>
                        {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
                    </span>
                    {!collapsed && <span className="text-[13.5px] font-medium">Collapse</span>}
                </Button>
            </div>
        </aside>
    )
}

// ─── Session page ─────────────────────────────────────────────────────────────
export default function SessionPage() {

    const [navCollapsed, setNavCollapsed] = useState(true)
    const [settingsOpen, setSettingsOpen] = useState(false)
    const [notifOpen, setNotifOpen] = useState(false)
    const [splitPct, setSplitPct] = useState(() => {

        try { return parseFloat(localStorage.getItem('session-split-pct') || '60') || 60 } catch { return 60 }
    })
    const isDragging = useRef(false)
    const containerRef = useRef<HTMLDivElement>(null)

    const onDragStart = useCallback((e: React.MouseEvent) => {
        e.preventDefault()
        isDragging.current = true
    }, [])

    useEffect(() => {
        const onMove = (e: MouseEvent) => {
            if (!isDragging.current || !containerRef.current) return
            const rect = containerRef.current.getBoundingClientRect()
            const navW = navCollapsed ? 52 : 220
            const pct = ((e.clientX - rect.left - navW) / (rect.width - navW)) * 100
            setSplitPct(Math.min(Math.max(pct, 25), 75))
        }
        const onUp = () => {
            if (isDragging.current) {
                isDragging.current = false
                setSplitPct(prev => {
                    // eslint-disable-next-line no-empty
                    try { localStorage.setItem('session-split-pct', String(prev)) } catch {}
                    return prev
                })
            }
        }
        window.addEventListener('mousemove', onMove)
        window.addEventListener('mouseup', onUp)
        return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp) }
    }, [navCollapsed])

    return (
        <div ref={containerRef} className="flex h-screen w-screen overflow-hidden relative" style={{ background: '#f5f5f5' }}>

            {/* ── Left nav sidebar ── */}
            <NavSidebar
                collapsed={navCollapsed}
                onToggle={() => setNavCollapsed(v => !v)}
                onSettingsOpen={() => setSettingsOpen(v => !v)}
                onNotifOpen={() => setNotifOpen(v => !v)}
                notifOpen={notifOpen}
            />

            {/* ── Work area ── */}
            <div className="flex flex-1 overflow-hidden">

                {/* Browser panel */}
                <div className="flex flex-col overflow-hidden p-2" style={{ width: `${splitPct}%` }}>
                    <div className="flex-1 overflow-hidden rounded-lg border border-border" style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.10), 0 1px 4px rgba(0,0,0,0.06)' }}>
                        <BrowserView />
                    </div>
                </div>

                {/* Drag handle */}
                <DragHandle onMouseDown={onDragStart} />

                {/* Chat panel */}
                <div className="flex flex-col overflow-hidden flex-1 p-2" style={{ minWidth: 260 }}>
                    <div className="flex-1 overflow-hidden rounded-lg border border-border" style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.10), 0 1px 4px rgba(0,0,0,0.06)' }}>
                        <ChatInterface />
                    </div>
                </div>
            </div>

            {/* ── Global settings drawer ── */}
            <GlobalSettingsDrawer open={settingsOpen} onClose={() => setSettingsOpen(false)} />
        </div>
    )
}
