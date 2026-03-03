import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'



const ease = [0.22, 1, 0.36, 1] as const

const FAQS = [
    {
        q: 'Do I need to know how to code?',
        a: 'Not at all. You describe what data you want in plain English — the agent handles everything else. No CSS selectors, no XPath, no scripts.',
    },
    {
        q: 'Can it scrape sites that use JavaScript or require login?',
        a: 'Yes. Your agent runs a real browser engine, so it renders JavaScript, handles SPAs, and can log into sites using credentials you provide. It works exactly like a human user would.',
    },
    {
        q: 'How does it bypass CAPTCHAs and anti-bot detection?',
        a: 'The agent automatically rotates IPs, randomizes browser fingerprints, handles cookie consent banners, and solves CAPTCHAs in real time — all without any manual configuration.',
    },
    {
        q: 'What export formats are supported?',
        a: 'You can export to CSV, JSON, or push data directly to Airtable, Google Sheets, or your own API via webhook. New integrations are added regularly.',
    },
    {
        q: 'Can I schedule recurring scraping jobs?',
        a: 'Yes. Set any job to run on a custom schedule — every hour, daily, weekly, or at a specific time. Your agent runs continuously in the background without supervision.',
    },
    {
        q: 'Is my data private and secure?',
        a: 'All scraped data is encrypted in transit and at rest. We never share or sell your data. You can delete your data at any time from the dashboard.',
    },
]

export default function FAQSection() {
    const [open, setOpen] = useState<number | null>(0)

    return (
        <section className="bg-surface py-20 px-6" id="faq">
            <div className="max-w-3xl mx-auto">

                {/* Header */}
                <motion.div
                    className="text-center mb-10"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.9, ease }}
                >
                    <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-brand/60 border border-brand/15 bg-surface rounded-full px-3 py-1 mb-4 shadow-sm">
                        Ask Us Anything
                    </span>
                    <h2 className="text-4xl md:text-5xl font-black tracking-tight text-brand leading-tight">
                        Frequently asked<br />
                        <span className="text-brand/30">questions.</span>
                    </h2>
                    <p className="mt-4 text-[15px] text-zinc-500 max-w-sm mx-auto leading-relaxed">
                        Can't find an answer? Email us at{' '}
                        <a href="mailto:hello@scrapeai.io" className="text-brand underline decoration-dotted">hello@scrapeai.io</a>
                    </p>
                </motion.div>

                {/* Accordion */}
                <motion.div
                    className="flex flex-col bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden"
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, ease, delay: 0.1 }}
                >
                    {FAQS.map((faq, i) => {
                        const isOpen = open === i
                        return (
                            <div
                                key={i}
                                className={`border-b border-zinc-100 last:border-b-0 cursor-pointer select-none transition-colors duration-150 ${isOpen ? 'bg-zinc-100/60' : 'hover:bg-zinc-50/30'}`}
                                onClick={() => setOpen(isOpen ? null : i)}
                            >
                                {/* Question row */}
                                <div className="flex items-center justify-between px-6 py-4 gap-4">
                                    <span className={`text-[14px] font-semibold leading-snug transition-colors duration-150 ${isOpen ? 'text-brand' : 'text-zinc-800'}`}>
                                        {faq.q}
                                    </span>
                                    <span className="shrink-0 text-zinc-400 text-lg leading-none w-5 text-center">
                                        {isOpen ? '−' : '+'}
                                    </span>
                                </div>

                                {/* Answer */}
                                <AnimatePresence initial={false}>
                                    {isOpen && (
                                        <motion.div
                                            key="answer"
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.3, ease }}
                                        >
                                            <p className="px-6 pb-5 text-[13px] text-zinc-500 leading-relaxed">
                                                {faq.a}
                                            </p>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        )
                    })}
                </motion.div>

                {/* Still have questions banner */}
                <motion.div
                    className="mt-4 flex items-center justify-between bg-white border border-zinc-200 rounded-2xl px-6 py-4 shadow-sm"
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7, ease, delay: 0.2 }}
                >
                    <div>
                        <p className="text-[14px] font-bold text-brand">Still have questions?</p>
                        <p className="text-[12px] text-zinc-400 mt-0.5">Our team is happy to help.</p>
                    </div>
                    <a
                        href="mailto:hello@scrapeai.io"
                        className="text-[13px] font-semibold text-zinc-700 border border-zinc-200 rounded-lg px-4 py-2 hover:border-zinc-400 transition-colors"
                    >
                        Contact support
                    </a>
                </motion.div>
            </div>
        </section>
    )
}
