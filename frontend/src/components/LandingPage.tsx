import Navbar from './Navbar'
import FeaturesSection from './FeaturesSection'
import FAQSection from './FAQSection'
import PricingSection from './PricingSection'
import Footer from './Footer'
import AuthModal from './AuthModal'
import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/ui/button'

const ease = [0.22, 1, 0.36, 1] as const

// ── Typing placeholder
const PLACEHOLDERS = [
  'Scrape top 20 iPhone prices from amazon.com…',
  'Extract all founder emails from YCombinator directory…',
  'Monitor competitor pricing across 50 URLs weekly…',
  'Pull job listings from LinkedIn for AI roles in SF…',
]

function useTypingPlaceholder() {
    const [text, setText] = useState('')
    const phraseIdx = useRef(0)
    const charIdx   = useRef(0)
    const deleting  = useRef(false)
    const timer     = useRef<ReturnType<typeof setTimeout>>()

    useEffect(() => {
        const tick = () => {
            const phrase = PLACEHOLDERS[phraseIdx.current]
            if (!deleting.current) {
                charIdx.current++
                setText(phrase.slice(0, charIdx.current))
                if (charIdx.current === phrase.length) {
                    deleting.current = true
                    timer.current = setTimeout(tick, 1800)
                    return
                }
                timer.current = setTimeout(tick, 42)
            } else {
                charIdx.current--
                setText(phrase.slice(0, charIdx.current))
                if (charIdx.current === 0) {
                    deleting.current = false
                    phraseIdx.current = (phraseIdx.current + 1) % PLACEHOLDERS.length
                }
                timer.current = setTimeout(tick, charIdx.current === 0 ? 400 : 22)
            }
        }
        timer.current = setTimeout(tick, 600)
        return () => clearTimeout(timer.current)
    }, [])

    return text
}

// ── Suggestion cards data
const SUGGESTIONS = [
  {
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.6} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
      </svg>
    ),
    title: 'Scrape product data',
    desc: 'Extract prices, titles, and ratings from any e-commerce site.',
    action: 'Try it',
    prompt: 'Scrape the top 20 iPhone listings on amazon.com with prices and ratings',
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.6} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" />
      </svg>
    ),
    title: 'Monitor prices',
    desc: 'Track competitor pricing and get structured reports automatically.',
    action: 'Monitor now',
    prompt: 'Monitor iPhone 15 Pro price changes across Amazon, BestBuy, and Walmart',
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.6} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
      </svg>
    ),
    title: 'Extract leads',
    desc: 'Pull contact info and company data from any directory or listing.',
    action: 'Extract now',
    prompt: 'Find all SaaS companies on Y Combinator with their founder emails',
  },
]

export default function LandingPage() {
    const [authOpen, setAuthOpen] = useState(false)
    const [authView, setAuthView] = useState<'login' | 'signup'>('login')
    const [inputValue, setInputValue] = useState('')
    const typingPlaceholder = useTypingPlaceholder()

    const handleSuggestion = (prompt: string) => setInputValue(prompt)

    const openLogin  = () => { setAuthView('login');  setAuthOpen(true) }
    const openSignup = () => { setAuthView('signup'); setAuthOpen(true) }

    return (
        <div className="flex flex-col font-sans bg-surface text-brand">
            <Navbar onLogin={openLogin} onSignup={openSignup} />

            {/* ── Hero ── */}
            <section className="relative overflow-hidden min-h-screen flex flex-col items-center justify-center bg-surface px-6 py-24">

                {/* Subtle centered dark blob */}
                <div aria-hidden className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-[820px] h-[560px] rounded-full bg-brand/[0.08] blur-[70px]" />
                </div>

                <div className="relative z-10 flex flex-col items-center w-full max-w-4xl gap-12">

                    {/* Icons — shared card */}
                    <motion.div
                        className="flex items-center bg-background border border-border shadow-md rounded-[6px] px-3 py-2.5 gap-1.5"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5, ease }}
                    >
                        <svg className="w-6 h-6 text-foreground/70" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
                        </svg>
                        <svg className="w-4 h-4 text-muted-foreground" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 2l2.09 6.26L21 10l-6.91 1.74L12 18l-2.09-6.26L3 10l6.91-1.74z" />
                        </svg>
                    </motion.div>

                    {/* Headline */}
                    <motion.div
                        className="text-center space-y-4"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.75, ease, delay: 0.08 }}
                    >
                        <h1
                            className="font-black tracking-tight text-brand"
                            style={{ fontSize: 'clamp(36px, 5vw, 64px)', lineHeight: 1.08 }}
                        >
                            Turn any website into{' '}
                            <span
                                className="bg-gradient-to-r from-black via-[#555] to-[#999] bg-clip-text text-transparent"
                            >
                                structured data.
                            </span>
                        </h1>
                        <p className="text-[17px] text-muted-foreground max-w-xl mx-auto leading-relaxed">
                            Describe what you need — our AI agent browses, clicks, and returns clean results. No code, no proxies.
                        </p>
                    </motion.div>

                    {/* Suggestion cards */}
                    <motion.div
                        className="grid sm:grid-cols-3 gap-4 w-full"
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, ease, delay: 0.18 }}
                    >
                        {SUGGESTIONS.map((s, i) => (
                            <motion.button
                                key={i}
                                onClick={() => handleSuggestion(s.prompt)}
                                className="text-left p-5 rounded-[6px] border border-border bg-background hover:border-foreground/30 hover:shadow-md transition-all group flex flex-col gap-3"
                                whileHover={{ y: -3 }}
                                transition={{ duration: 0.15 }}
                            >
                                <span className="w-10 h-10 rounded-[6px] bg-secondary border border-border flex items-center justify-center text-muted-foreground group-hover:text-foreground group-hover:border-border transition-colors">
                                    {s.icon}
                                </span>
                                <div>
                                    <p className="font-semibold text-[14px] text-foreground">{s.title}</p>
                                    <p className="text-[12px] text-muted-foreground leading-relaxed mt-1">{s.desc}</p>
                                </div>
                                <span className="text-[12px] font-medium text-muted-foreground border border-border rounded-[6px] px-3 py-1 self-start group-hover:border-foreground/30 group-hover:text-foreground transition-colors">
                                    {s.action} →
                                </span>
                            </motion.button>
                        ))}
                    </motion.div>

                    {/* Input bar */}
                    <motion.div
                        className="w-full"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, ease, delay: 0.28 }}
                    >
                        <div className="flex items-center gap-3 w-full bg-background border border-border rounded-[6px] px-5 py-4 shadow-sm hover:border-foreground/30 focus-within:border-foreground/40 focus-within:shadow-md transition-all">
                            <input
                                type="text"
                                value={inputValue}
                                onChange={e => setInputValue(e.target.value)}
                                placeholder={typingPlaceholder}
                                className="flex-1 bg-transparent text-[15px] text-foreground placeholder:text-muted-foreground outline-none"
                                onKeyDown={e => { if (e.key === 'Enter' && inputValue.trim()) openSignup() }}
                            />
                            <Button
                                onClick={() => inputValue.trim() && openSignup()}
                                disabled={!inputValue.trim()}
                                className="flex items-center gap-2 px-4 py-2.5 rounded-[6px] bg-brand hover:bg-brand-hover text-primary-foreground font-semibold text-[13px] shrink-0 h-auto disabled:opacity-30"
                            >
                                Run
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 10.5L12 3m0 0l7.5 7.5M12 3v18" />
                                </svg>
                            </Button>
                        </div>
                        <p className="text-center text-[12px] text-muted-foreground mt-3">
                            Free to start · No credit card required
                        </p>
                    </motion.div>

                </div>
            </section>

            <FeaturesSection />
            <PricingSection />
            <FAQSection />
            <Footer />

            <AuthModal
                open={authOpen}
                initialView={authView}
                onClose={() => setAuthOpen(false)}
            />
        </div>
    )
}
