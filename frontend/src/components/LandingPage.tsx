import { useNavigate } from 'react-router-dom'
import Navbar from './Navbar'
import BrowserCard from './BrowserCard'
import FeaturesSection from './FeaturesSection'
import PricingSection from './PricingSection'
import FAQSection from './FAQSection'
import Footer from './Footer'
import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

const ease = [0.22, 1, 0.36, 1] as const

export default function LandingPage() {
    const navigate = useNavigate()
    const cardTopRightRef = useRef<HTMLDivElement>(null)
    const cardBottomLeftRef = useRef<HTMLDivElement>(null)
    const blobARef = useRef<HTMLDivElement>(null)
    const blobBRef = useRef<HTMLDivElement>(null)

    // Parallax on scroll
    useEffect(() => {
        const onScroll = () => {
            const y = window.scrollY
            if (cardTopRightRef.current)
                cardTopRightRef.current.style.transform = `rotate(12deg) translateY(${-y * 0.18}px)`
            if (cardBottomLeftRef.current)
                cardBottomLeftRef.current.style.transform = `rotate(-8deg) translateY(${-y * 0.12}px)`
            if (blobARef.current)
                blobARef.current.style.transform = `translateY(${-y * 0.08}px)`
            if (blobBRef.current)
                blobBRef.current.style.transform = `translateY(${y * 0.06}px)`
        }
        window.addEventListener('scroll', onScroll, { passive: true })
        return () => window.removeEventListener('scroll', onScroll)
    }, [])

    return (
        <div className="flex flex-col bg-surface font-sans">
            <Navbar />

            {/* ── Hero — full viewport ── */}
            <main className="h-screen flex flex-col items-center justify-center relative overflow-hidden">

                {/* Floating card — top right */}
                <motion.div
                    ref={cardTopRightRef}
                    className="absolute top-[8%] right-[8%] z-10"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 1.2, ease, delay: 0.4 }}
                    style={{ animation: 'floatA 6s ease-in-out infinite', willChange: 'transform' }}
                >
                    <BrowserCard url="example.com" highlight="✦ Data extracted" />
                </motion.div>

                {/* Floating card — bottom left */}
                <motion.div
                    ref={cardBottomLeftRef}
                    className="absolute bottom-[10%] left-[6%] z-10"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 1.2, ease, delay: 0.6 }}
                    style={{ animation: 'floatB 7s ease-in-out infinite', willChange: 'transform' }}
                >
                    <BrowserCard url="example.com" highlight="✦ 142 results" />
                </motion.div>

                {/* Background blobs */}
                <div
                    ref={blobARef}
                    className="absolute top-[15%] left-[20%] w-[420px] h-[420px] rounded-full pointer-events-none"
                    style={{ background: 'radial-gradient(circle, rgba(100,100,120,0.12) 0%, transparent 70%)', willChange: 'transform' }}
                />
                <div
                    ref={blobBRef}
                    className="absolute bottom-[5%] right-[15%] w-[320px] h-[320px] rounded-full pointer-events-none"
                    style={{ background: 'radial-gradient(circle, rgba(44,44,44,0.08) 0%, transparent 70%)', willChange: 'transform' }}
                />

                {/* Hero text */}
                <div className="relative z-20 text-center max-w-3xl px-6">
                    <motion.h1
                        className="font-black tracking-tight text-brand leading-[1.05]"
                        style={{ fontSize: 'clamp(52px, 8vw, 96px)', letterSpacing: '-0.04em' }}
                        initial={{ opacity: 0, y: 28 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1.1, ease }}
                    >
                        Scrape the web,{' '}
                        <br />
                        visually,{' '}
                        <span className="text-brand/40">instantly.</span>
                    </motion.h1>

                    <motion.p
                        className="mt-7 text-lg text-zinc-500 leading-relaxed font-normal"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1.1, ease, delay: 0.1 }}
                    >
                        Control a real browser with plain English. Extract structured
                        data from any website — no coding required.
                    </motion.p>

                    {/* CTA buttons */}
                    <motion.div
                        className="mt-11 flex justify-center gap-3 flex-wrap"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1.1, ease, delay: 0.2 }}
                    >
                        <button
                            onClick={() => navigate('/app')}
                            className="text-[15px] font-bold text-white bg-brand px-9 py-3.5 rounded-lg shadow-lg hover:shadow-xl hover:opacity-80 transition-all duration-150 tracking-tight"
                        >
                            Try for free →
                        </button>
                        <button
                            onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
                            className="text-[15px] font-semibold text-brand bg-white border border-zinc-200 px-9 py-3.5 rounded-lg shadow-md hover:shadow-lg hover:border-zinc-400 transition-all duration-150"
                        >
                            See how it works
                        </button>
                    </motion.div>

                    <motion.p
                        className="mt-6 text-[13px] text-zinc-400"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.9, delay: 0.35 }}
                    >
                        No credit card required · Works on any website
                    </motion.p>
                </div>

                {/* Scroll hint */}
                <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-zinc-300 animate-bounce">
                    <span className="text-[11px] tracking-widest uppercase">Scroll</span>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="6 9 12 15 18 9" />
                    </svg>
                </div>
            </main>

            <FeaturesSection />
            <PricingSection />
            <FAQSection />
            <Footer />

            {/* Float animations */}
            <style>{`
                @keyframes floatA {
                    0%, 100% { transform: rotate(12deg) translateY(0px); }
                    50%       { transform: rotate(12deg) translateY(-22px); }
                }
                @keyframes floatB {
                    0%, 100% { transform: rotate(-8deg) translateY(0px); }
                    50%       { transform: rotate(-8deg) translateY(-18px); }
                }
            `}</style>
        </div>
    )
}
