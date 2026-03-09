import { Check } from 'lucide-react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/ui/button'

const ease = [0.22, 1, 0.36, 1] as const

const PLANS = [
    {
        name: 'Starter',
        desc: 'Perfect for solo developers and small scraping projects.',
        price: 9,
        features: ['1,000 pages / month', 'JavaScript rendering', 'CSV & JSON export', 'Basic CAPTCHA solving'],
        highlight: false,
    },
    {
        name: 'Pro',
        desc: 'For teams that need speed, stealth, and scale.',
        price: 29,
        features: ['50,000 pages / month', 'IP rotation & geo-targeting', 'Scheduled workflows', 'Priority support', 'Webhook & API export'],
        highlight: true,
    },
    {
        name: 'Scale',
        desc: 'Unlimited power for enterprise data pipelines.',
        price: 99,
        features: ['Unlimited pages', 'Dedicated browser sessions', 'Custom integrations', 'SLA guarantee', 'Dedicated account manager'],
        highlight: false,
    },
]

export default function PricingSection() {
    const navigate = useNavigate()

    return (
        <section className="bg-surface py-24 px-6 border-t border-zinc-100" id="pricing">
            <div className="max-w-5xl mx-auto">

                {/* Header */}
                <motion.div
                    className="text-center mb-12"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.9, ease }}
                >
                    <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-zinc-500 border border-zinc-200 bg-white rounded-full px-3 py-1 mb-4">
                        ✦ Our Plans
                    </span>
                    <h2 className="text-4xl md:text-5xl font-black tracking-tight text-brand leading-tight">
                        The right plan<br />
                        <span className="text-zinc-300">for every scale.</span>
                    </h2>
                    <p className="mt-4 text-[15px] text-zinc-500 max-w-md mx-auto leading-relaxed">
                        Start free, scale when you need. Every plan includes our core AI browser agent — no hidden fees.
                    </p>
                </motion.div>

                {/* Pricing cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {PLANS.map((plan, i) => (
                        <motion.div
                            key={plan.name}
                            className={`rounded-[6px] p-7 flex flex-col gap-5 border ${
                                plan.highlight
                                    ? 'bg-brand text-white border-brand shadow-2xl scale-[1.03]'
                                    : 'bg-white text-brand border-zinc-200 shadow-md'
                            }`}
                            initial={{ opacity: 0, y: 28 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            whileHover={{ y: plan.highlight ? -8 : -6, transition: { duration: 0.25 } }}
                            transition={{ duration: 0.9, ease, delay: 0.1 + i * 0.1 }}
                        >
                            {/* Name + desc */}
                            <div>
                                <h3 className="text-2xl font-black tracking-tight">{plan.name}</h3>
                                <p className={`mt-1 text-[13px] leading-snug ${plan.highlight ? 'text-white/70' : 'text-zinc-500'}`}>
                                    {plan.desc}
                                </p>
                            </div>

                            {/* Price */}
                            <div className="flex items-end gap-1">
                                <span className="text-5xl font-black tracking-tight">${plan.price}</span>
                                <span className={`pb-1.5 text-sm ${plan.highlight ? 'text-white/60' : 'text-zinc-400'}`}>/mo</span>
                            </div>

                            {/* CTA */}
                            <Button
                                onClick={() => navigate('/app')}
                                className={`w-full py-3 rounded-[6px] font-bold text-[14px] tracking-tight h-auto ${
                                    plan.highlight
                                        ? 'bg-white text-brand hover:bg-zinc-100 shadow-lg'
                                        : 'bg-brand text-white hover:bg-brand-hover shadow-md'
                                }`}
                            >
                                Try this plan
                            </Button>

                            {/* Features */}
                            <ul className="flex flex-col gap-2.5 pt-1">
                                {plan.features.map((f) => (
                                    <li key={f} className="flex items-center gap-2.5 text-[13px]">
                                        <Check className={`w-4 h-4 shrink-0 ${plan.highlight ? 'text-white/60' : 'text-zinc-400'}`} />
                                        <span className={plan.highlight ? 'text-white/85' : 'text-zinc-600'}>{f}</span>
                                    </li>
                                ))}
                            </ul>
                        </motion.div>
                    ))}
                </div>

                <motion.p
                    className="text-center mt-10 text-[13px] text-zinc-400"
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.9, delay: 0.4 }}
                >
                    All plans include a 7-day free trial. No credit card required.
                </motion.p>
            </div>
        </section>
    )
}
