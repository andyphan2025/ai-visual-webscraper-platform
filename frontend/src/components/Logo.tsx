import { useNavigate } from 'react-router-dom'
import { APP_NAME } from '@/lib/config'
import { Button } from '@/ui/button'
import { cn } from '@/lib/utils'

interface LogoProps {
    size?: number
    /** Show app name text next to the mark */
    showName?: boolean
    /** Override name text size (px) */
    nameSizePx?: number
    /** If true, clicking navigates to `/` (landing page). Default: true */
    clickable?: boolean
    className?: string
}

export function Logo({ size = 24, showName = false, nameSizePx = 14.5, clickable = true, className }: LogoProps) {
    const navigate = useNavigate()

    const mark = (
        <div
            className="bg-brand flex items-center justify-center shrink-0"
            style={{ width: size, height: size, borderRadius: 6 }}
        >
            <span
                className="text-primary-foreground"
                style={{ fontWeight: 900, fontSize: size * 0.6, lineHeight: 1, letterSpacing: '-0.03em' }}
            >
                C
            </span>
        </div>
    )

    if (!clickable) {
        return (
            <div className={cn('flex items-center gap-2', className)}>
                {mark}
                {showName && (
                    <span className="font-bold tracking-tight text-brand" style={{ fontSize: nameSizePx }}>
                        {APP_NAME}
                    </span>
                )}
            </div>
        )
    }

    return (
        <Button
            variant="ghost"
            onClick={() => navigate('/')}
            className={cn('flex items-center gap-2 cursor-pointer h-auto p-0 hover:bg-transparent', className)}
            title="Go to home page"
        >
            {mark}
            {showName && (
                <span className="font-bold tracking-tight text-brand" style={{ fontSize: nameSizePx }}>
                    {APP_NAME}
                </span>
            )}
        </Button>
    )
}
