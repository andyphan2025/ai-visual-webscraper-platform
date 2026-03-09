import { useState, useEffect } from 'react'
import { Logo } from './Logo'
import { Button } from '@/ui/button'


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
            <Logo size={28} showName nameSizePx={17} />

            {/* Nav links */}
            <div className="hidden md:flex items-center gap-6 text-[13px] font-medium text-muted-foreground">
                {[
                    { label: 'Features', id: 'features' },
                    { label: 'Pricing',  id: 'pricing'  },
                    { label: 'FAQ',      id: 'faq'      },
                ].map(({ label, id }) => (
                    <Button
                        key={id}
                        variant="ghost"
                        size="sm"
                        onClick={() => scrollTo(id)}
                        className="px-0 h-auto font-normal hover:text-brand hover:bg-transparent transition-colors duration-150"
                    >
                        {label}
                    </Button>
                ))}
                <a href="#" className="hover:text-brand transition-colors duration-150">Docs</a>
            </div>

            {/* Auth */}
            <div className="flex items-center gap-2">
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={onLogin}
                    className="text-[13px] font-medium text-muted-foreground hover:text-brand hover:bg-transparent px-3.5"
                >
                    Log in
                </Button>
                <Button
                    onClick={onSignup}
                    size="sm"
                    className="text-[13px] font-semibold bg-brand text-primary-foreground hover:bg-brand-hover px-4 rounded-[6px]"
                >
                    Sign up free
                </Button>
            </div>
        </nav>
    )
}
