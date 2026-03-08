import { useState, useEffect } from 'react'
import { APP_NAME } from '../lib/config'

/** Simple 'C' lettermark — bold white letter inside a brand square */
function Logo({ size = 28 }: { size?: number }) {
    return (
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
}

export default function Navbar({ onLogin, onSignup }: { onLogin?: () => void; onSignup?: () => void }) {
    const [scrolled, setScrolled] = useState(false)

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 24)
        window.addEventListener('scroll', onScroll, { passive: true })
        return () => window.removeEventListener('scroll', onScroll)
    }, [])

    const scrollTo = (id: string) =>
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

    return (
        <nav className={`fixed top-0 inset-x-0 z-50 flex items-center justify-between px-8 h-14 transition-all duration-300 ${
            scrolled
                ? 'bg-background/90 backdrop-blur-md border-b border-border shadow-sm'
                : 'bg-transparent'
        }`}>
            {/* Logo */}
            <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex items-center gap-2 cursor-pointer">
                <Logo size={28} />
                <span className="font-bold text-[17px] tracking-tight text-brand">
                    {APP_NAME}
                </span>
            </button>

            {/* Nav links */}
            <div className="hidden md:flex items-center gap-6 text-[13px] font-medium text-muted-foreground">
                {[
                    { label: 'Features', id: 'features' },
                    { label: 'Pricing',  id: 'pricing'  },
                    { label: 'FAQ',      id: 'faq'      },
                ].map(({ label, id }) => (
                    <button
                        key={id}
                        onClick={() => scrollTo(id)}
                        className="hover:text-brand transition-colors duration-150 cursor-pointer bg-transparent border-none p-0"
                    >
                        {label}
                    </button>
                ))}
                <a href="#" className="hover:text-brand transition-colors duration-150">Docs</a>
            </div>

            {/* Auth */}
            <div className="flex items-center gap-2">
                <button
                    onClick={onLogin}
                    className="text-[13px] font-medium text-muted-foreground px-3.5 py-1.5 rounded-[6px] hover:text-brand transition-colors duration-150"
                >
                    Log in
                </button>
                <button
                    onClick={onSignup}
                    className="text-[13px] font-semibold text-primary-foreground bg-brand px-4 py-1.5 rounded-[6px] shadow-sm hover:bg-brand-hover transition-all duration-150"
                >
                    Sign up free
                </button>
            </div>
        </nav>
    )
}
