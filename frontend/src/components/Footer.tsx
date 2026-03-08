import { APP_NAME, APP_TAGLINE } from '../lib/config'

const LINKS = [
    { label: 'Features', href: '#features' },
    { label: 'Pricing',  href: '#pricing'  },
    { label: 'FAQ',      href: '#faq'      },
    { label: 'Docs',     href: '#'         },
    { label: 'Privacy',  href: '#'         },
    { label: 'Terms',    href: '#'         },
]

export default function Footer() {
    const year = new Date().getFullYear()

    return (
        <footer className="bg-surface border-t border-zinc-200 text-zinc-500 py-10 px-6">
            <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-8">

                <div className="flex flex-col gap-1.5">
                    <span className="text-brand font-black text-[18px] tracking-tight">{APP_NAME}</span>
                    <span className="text-[12px] text-zinc-400">{APP_TAGLINE}</span>
                </div>

                <div className="flex flex-wrap gap-x-8 gap-y-2 text-[13px]">
                    {LINKS.map(l => (
                        <a key={l.label} href={l.href} className="hover:text-brand transition-colors duration-150">
                            {l.label}
                        </a>
                    ))}
                </div>

                <span className="text-[12px] shrink-0">© {year} {APP_NAME}</span>
            </div>
        </footer>
    )
}
