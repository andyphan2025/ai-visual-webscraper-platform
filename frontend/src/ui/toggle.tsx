import { cn } from '@/lib/utils'

interface ToggleProps {
    on: boolean
    onChange: () => void
    className?: string
    disabled?: boolean
}

export function Toggle({ on, onChange, className, disabled }: ToggleProps) {
    return (
        <div
            role="switch"
            aria-checked={on}
            onClick={disabled ? undefined : onChange}
            className={cn(
                'shrink-0 relative transition-colors duration-150',
                disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer',
                className,
            )}
            style={{
                width: 32,
                height: 18,
                borderRadius: 999,
                background: on ? 'var(--color-brand)' : 'var(--color-progress-done)',
            }}
        >
            <div
                style={{
                    position: 'absolute',
                    top: 2,
                    left: on ? 16 : 2,
                    width: 14,
                    height: 14,
                    borderRadius: '50%',
                    background: '#fff',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                    transition: 'left 0.15s ease',
                }}
            />
        </div>
    )
}
