import { useNavigate } from 'react-router-dom'
import { Zap } from 'lucide-react'
import { useState, useEffect } from 'react'

export default function Navbar() {
    const navigate = useNavigate()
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
                ? 'bg-surface/80 backdrop-blur-md border-b border-zinc-200/70 shadow-sm'
                : 'bg-transparent'
        }`}>
            {/* Logo */}
            <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex items-center gap-2 cursor-pointer">
                <div className="w-7 h-7 rounded-lg bg-brand flex items-center justify-center">
                    <Zap className="w-3.5 h-3.5 text-white fill-white" />
                </div>
                <span className="font-bold text-[17px] tracking-tight text-brand">
                    scrapeai<span className="text-zinc-300">.</span>
                </span>
            </button>

            {/* Nav links */}
            <div className="hidden md:flex items-center gap-6 text-[13px] font-medium text-zinc-500">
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
                    onClick={() => navigate('/app')}
                    className="text-[13px] font-medium text-zinc-500 px-3.5 py-1.5 rounded-lg hover:text-brand transition-colors duration-150"
                >
                    Log in
                </button>
                <button
                    onClick={() => navigate('/app')}
                    className="text-[13px] font-semibold text-white bg-brand px-4 py-1.5 rounded-lg shadow-sm hover:opacity-80 transition-all duration-150"
                >
                    Sign up free
                </button>
            </div>
        </nav>
    )
}
