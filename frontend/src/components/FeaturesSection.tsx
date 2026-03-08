import { Shield, Database, Globe, Zap } from 'lucide-react'
import { motion } from 'framer-motion'


const ease = [0.22, 1, 0.36, 1] as const

// ── Decorative shapes (pure CSS) ──────────────────────────────────────────────

function Circles({ color }: { color: string }) {
    return (
        <div className="absolute bottom-0 right-0 w-40 h-40 pointer-events-none overflow-hidden rounded-br-[6px]">
            {[80, 55, 30].map((size, i) => (
                <div
                    key={i}
                    className="absolute border-[2px] rounded-full"
                    style={{
                        width: size, height: size,
                        bottom: -(size / 3), right: -(size / 3),
                        borderColor: color,
                        opacity: 0.35 - i * 0.08,
                    }}
                />
            ))}
        </div>
    )
}

function Squiggle({ color }: { color: string }) {
    return (
        <div className="absolute top-4 right-4 w-24 h-24 pointer-events-none opacity-25">
            <svg viewBox="0 0 80 80" fill="none">
                <path
                    d="M10 20 C20 10, 30 30, 40 20 S60 10, 70 20 S90 30, 80 40"
                    stroke={color} strokeWidth="3" strokeLinecap="round" fill="none"
                />
                <path
                    d="M10 40 C20 30, 30 50, 40 40 S60 30, 70 40 S90 50, 80 60"
                    stroke={color} strokeWidth="3" strokeLinecap="round" fill="none"
                />
                <path
                    d="M10 60 C20 50, 30 70, 40 60 S60 50, 70 60 S90 70, 80 80"
                    stroke={color} strokeWidth="3" strokeLinecap="round" fill="none"
                />
            </svg>
        </div>
    )
}

// ── Cards data ────────────────────────────────────────────────────────────────

const CARDS = [
    {
        tag: 'Stealth mode',
        tagDot: '#7c6eed',
        icon: Shield,
        title: 'Invisible to every anti-bot system',
        desc: 'Your agent rotates IPs, solves CAPTCHAs, randomizes fingerprints, and handles cookie walls — silently, every time.',
        bg: '#EDEAF8',
        shapeColor: '#7c6eed',
        Shape: Squiggle,
    },
    {
        tag: 'Clean output',
        tagDot: '#3b82f6',
        icon: Database,
        title: 'Structured data, ready to use',
        desc: 'No raw HTML, no regex. Get clean rows in CSV, JSON, or push directly to your pipeline.',
        bg: '#E8F0FD',
        shapeColor: '#3b82f6',
        Shape: Circles,
    },
    {
        tag: 'Geo coverage',
        tagDot: '#0d9488',
        icon: Globe,
        title: 'Any region, any language',
        desc: 'City-level geo-targeting lets you scrape region-locked prices, local listings, and country-specific content at scale.',
        bg: '#E6F4F3',
        shapeColor: '#0d9488',
        Shape: Circles,
    },
    {
        tag: 'Resilience',
        tagDot: '#6366f1',
        icon: Zap,
        title: 'Self-healing agents that never quit',
        desc: 'Rate limits, retries, flaky connections — your agent adapts automatically. 99.1% success rate without manual intervention.',
        bg: '#EEECF9',
        shapeColor: '#6366f1',
        Shape: Squiggle,
    },
]

// ── Component ─────────────────────────────────────────────────────────────────

export default function FeaturesSection() {
    return (
        <section className="bg-surface py-24 px-6 border-t border-zinc-100" id="features">
            <div className="max-w-5xl mx-auto">

                {/* Header */}
                <motion.div
                    className="text-center mb-10"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.9, ease }}
                >
                    <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-brand/60 border border-brand/15 bg-white rounded-full px-3 py-1 mb-4 shadow-sm">
                        ✦ Powerful Features
                    </span>
                    <h2 className="text-4xl md:text-5xl font-black tracking-tight text-brand leading-tight">
                        Everything you need to<br />
                        <span className="text-brand/30">scrape the web.</span>
                    </h2>
                    <p className="mt-4 text-[15px] text-zinc-500 max-w-lg mx-auto leading-relaxed">
                        From stealth browsing to global geo-coverage — your AI agent handles the full pipeline.
                    </p>
                </motion.div>

                {/* 2×2 bento grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {CARDS.map((card, i) => (
                        <motion.div
                            key={card.tag}
                            className="relative rounded-[6px] p-7 flex flex-col gap-3 overflow-hidden min-h-[220px]"
                            style={{ backgroundColor: card.bg }}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.7, ease, delay: 0.07 * i }}
                            whileHover={{ y: -4, transition: { duration: 0.2 } }}
                        >
                            {/* Decorative shape */}
                            <card.Shape color={card.shapeColor} />

                            {/* Icon + Tag */}
                            <div className="flex items-center gap-2 self-start">
                                <div className="w-8 h-8 rounded-[6px] flex items-center justify-center" style={{ backgroundColor: card.shapeColor + '20' }}>
                                    <card.icon className="w-4 h-4" style={{ color: card.shapeColor }} />
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: card.tagDot }} />
                                    <span className="text-[12px] font-semibold text-zinc-600">{card.tag}</span>
                                </div>
                            </div>

                            {/* Text */}
                            <h3 className="text-[22px] font-black text-brand leading-tight tracking-tight max-w-[80%]">
                                {card.title}
                            </h3>
                            <p className="text-[13px] text-zinc-500 leading-relaxed max-w-[75%]">
                                {card.desc}
                            </p>

                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    )
}
