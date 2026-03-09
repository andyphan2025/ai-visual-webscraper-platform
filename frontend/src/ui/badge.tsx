import { cn } from '@/lib/utils'

export type BadgeVariant =
    | 'live'      // Running / Connected  — green
    | 'warn'      // Queued / Warning     — amber
    | 'error'     // Failed / Error       — red
    | 'done'      // Completed / Neutral  — zinc
    | 'info'      // Info / Notification  — blue
    | 'default'   // Generic pill         — zinc bg, dark text

const VARIANT_STYLES: Record<BadgeVariant, string> = {
    live:    'text-[--color-status-live]    bg-[--color-status-live-bg]',
    warn:    'text-[--color-status-warn]    bg-[--color-status-warn-bg]',
    error:   'text-[--color-status-error]   bg-[--color-status-error-bg]',
    done:    'text-[--color-status-done]    bg-[--color-status-done-bg]',
    info:    'text-[--color-info]           bg-[--color-info-bg]',
    default: 'text-zinc-500 bg-zinc-100',
}

interface BadgeProps {
    variant?: BadgeVariant
    children: React.ReactNode
    className?: string
}

export function Badge({ variant = 'default', children, className }: BadgeProps) {
    return (
        <span
            className={cn(
                'inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0',
                VARIANT_STYLES[variant],
                className,
            )}
        >
            {children}
        </span>
    )
}

/** Map a job status string to a Badge variant */
export function jobStatusVariant(status: string): BadgeVariant {
    switch (status) {
        case 'Running':   return 'live'
        case 'Queued':    return 'warn'
        case 'Completed': return 'done'
        case 'Stopped':   return 'done'
        case 'Failed':    return 'error'
        default:          return 'default'
    }
}
