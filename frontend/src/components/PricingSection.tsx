import { Check } from 'lucide-react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'

const ease = [0.22, 1, 0.36, 1] as const

const PLANS = [
    {
        name: 'Starter',
        desc: 'Perfect for solo developers and small scraping projects.',
        price: 9,
        features: [
            '1,000 pages / month',
            'JavaScript rendering',
            'CSV & JSON export',
            'Basic CAPTCHA solving',
        ],
        highlight: false,
    },
    {
        name: 'Pro',
        desc: 'For teams that need speed, stealth, and scale.',
        price: 29,
        features: [
            '50,000 pages / month',
            'IP rotation & geo-targeting',
            'Scheduled workflows',
            'Priority support',
            'Webhook & API export',
        ],
        highlight: true,
    },
    {
        name: 'Scale',
        desc: 'Unlimited power for enterprise data pipelines.',
        price: 99,
        features: [
            'Unlimited pages',
            'Dedicated browser sessions',
            'Custom integrations',
            'SLA guarantee',
            'Dedicated account manager',
        ],
        highlight: false,
    },
]

export default function PricingSection() {
    const navigate = useNavigate()

    return (
        <section className="bg-surface py-24 px-6" id="pricing">
            <div className="max-w-5xl mx-auto">

                {/* Header — matches FeaturesSection style */}
                <motion.div
                    className="text-center mb-12"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.9, ease }}
                >
                    <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-brand/60 border border-brand/15 bg-white rounded-full px-3 py-1 mb-4 shadow-sm">
                        ✦ Our Plans
                    </span>
                    <h2 className="text-4xl md:text-5xl font-black tracking-tight text-brand leading-tight">
                        The right plan<br />
                        <span className="text-brand/30">for every scale.</span>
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
                            className={`rounded-2xl p-7 flex flex-col gap-5 border ${
                                plan.highlight
                                    ? 'bg-brand text-white border-brand shadow-2xl scale-[1.03]'
                                    : 'bg-white text-brand border-zinc-100 shadow-md'
                            }`}
                            initial={{ opacity: 0, y: 28 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            whileHover={{ y: plan.highlight ? -8 : -6, transition: { duration: 0.25 } }}
                            transition={{ duration: 0.9, ease, delay: 0.1 + i * 0.1 }}
                        >
                            {/* Icon */}
                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                                plan.highlight ? 'bg-white/15' : 'bg-brand/8'
                            }`}>
                                <div className={`w-4 h-4 rounded-sm rotate-45 ${
                                    plan.highlight ? 'bg-white/60' : 'bg-brand/40'
                                }`} />
                            </div>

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
                            <button
                                onClick={() => navigate('/app')}
                                className={`w-full py-3 rounded-xl font-bold text-[14px] tracking-tight transition-all duration-150 flex items-center justify-center gap-2 ${
                                    plan.highlight
                                        ? 'bg-white text-brand hover:bg-white/90 shadow-lg'
                                        : 'bg-brand text-white hover:opacity-80 shadow-md'
                                }`}
                            >
                                Try this plan
                                <span className="text-xs opacity-60">✦</span>
                            </button>

                            {/* Features */}
                            <ul className="flex flex-col gap-2.5 pt-1">
                                {plan.features.map((f) => (
                                    <li key={f} className="flex items-center gap-2.5 text-[13px]">
                                        <Check className={`w-4 h-4 shrink-0 ${plan.highlight ? 'text-white/70' : 'text-brand/50'}`} />
                                        <span className={plan.highlight ? 'text-white/85' : 'text-zinc-600'}>
                                            {f}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </motion.div>
                    ))}
                </div>

                {/* Footer note */}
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
