import { cn } from '@/lib/utils'

interface SectionLabelProps {
    children: React.ReactNode
    className?: string
}

export function SectionLabel({ children, className }: SectionLabelProps) {
    return (
        <p
            className={cn(
                'text-[10.5px] font-semibold text-muted-foreground uppercase tracking-wider mb-2',
                className,
            )}
        >
            {children}
        </p>
    )
}
