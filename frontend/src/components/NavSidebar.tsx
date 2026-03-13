import { useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Logo } from './Logo'
import { Button } from '@/ui/button'
import { NotificationPopover, NOTIFS } from './NotificationPopover'
import { cn } from '@/lib/utils'
import {
    Home, MonitorPlay, History, Layers,
    HelpCircle, Settings, Bell,
    ChevronLeft, ChevronRight,
} from 'lucide-react'

// ─── Nav item definitions ─────────────────────────────────────────────────────
const NAV_TOP = [
    { icon: Home,        label: 'Home',         id: 'home',      route: '/'         },
    { icon: MonitorPlay, label: 'Live Session',  id: 'session',   route: '/app'      },
    { icon: History,     label: 'Past Sessions', id: 'history',   route: '/sessions' },
    { icon: Layers,      label: 'Templates',     id: 'templates', route: null        },
] as const

const NAV_BOTTOM = [
    { icon: HelpCircle, label: 'Help',     id: 'help',     action: 'help'     },
    { icon: Settings,   label: 'Settings', id: 'settings', action: 'settings' },
] as const

// ─── Layout constants (keep icons pixel-aligned across all rows) ──────────────
const PL  = 14   // padding-left
const PR  = 10   // padding-right
const IW  = 22   // icon cell width
const GAP = 11   // gap between icon and label

// ─── Props ────────────────────────────────────────────────────────────────────
export interface NavSidebarProps {
    /** Which nav item is currently active — must match one of the nav item `id`s */
    activeNavId: string
    collapsed: boolean
    onToggle: () => void
    notifOpen: boolean
    onNotifOpen: () => void
    /** Optional — only the live session page needs a settings drawer */
    onSettingsOpen?: () => void
}

// ─── Component ────────────────────────────────────────────────────────────────
export function NavSidebar({
    activeNavId,
    collapsed,
    onToggle,
    notifOpen,
    onNotifOpen,
    onSettingsOpen,
}: NavSidebarProps) {
    const navigate  = useNavigate()
    const bellRef   = useRef<HTMLButtonElement>(null)

    function NavItem({
        icon: Icon, label, id, route, action,
    }: {
        icon: React.ElementType
        label: string
        id: string
        route?: string | null
        action?: string
    }) {
        const isActive = id === activeNavId
        return (
            <Button
                variant="ghost"
                onClick={() => {
                    if (route)          navigate(route)
                    if (action === 'settings') onSettingsOpen?.()
                }}
                title={collapsed ? label : undefined}
                className={cn(
                    'flex items-center w-full h-10 justify-start gap-0 hover:bg-secondary',
                    isActive ? 'bg-secondary text-foreground' : 'text-muted-foreground',
                )}
                style={{ borderRadius: 6, paddingLeft: PL, paddingRight: PR, gap: GAP }}
            >
                <span className="flex items-center justify-center shrink-0" style={{ width: IW }}>
                    <Icon size={17} />
                </span>
                {!collapsed && <span className="text-[13.5px] font-medium truncate">{label}</span>}
                {isActive && !collapsed && (
                    <span className="ml-auto w-1.5 h-1.5 rounded-full bg-muted-foreground shrink-0" />
                )}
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
                    <Logo size={22} showName={!collapsed} nameSizePx={14.5} className="w-full" />
                </span>
            </div>

            {/* Top nav */}
            <nav className="flex flex-col gap-0.5 py-2 flex-1 overflow-y-auto">
                {NAV_TOP.map(item => (
                    <NavItem key={item.id} {...item} />
                ))}
            </nav>

            {/* Bottom nav */}
            <div className="flex flex-col gap-0.5 py-2 border-t border-border">
                {NAV_BOTTOM.map(item => (
                    <NavItem key={item.id} {...item} />
                ))}

                {/* Bell — notification popover */}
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
                                <span
                                    className="absolute -top-1 -right-0.5 w-2 h-2 rounded-full border-2 border-background"
                                    style={{ background: 'var(--color-info)' }}
                                />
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
                    title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                    className="flex items-center w-full mt-0.5 h-9 justify-start text-muted-foreground hover:bg-secondary hover:text-foreground"
                    style={{ borderRadius: 6, paddingLeft: PL, paddingRight: PR, gap: GAP }}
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
