const ROWS = ['w-3/4', 'w-full', 'w-5/6', 'w-2/3', 'w-4/5', 'w-full', 'w-1/2', 'w-4/5']

export default function BrowserCard({ url, highlight, className = '' }: {
    url: string
    highlight: string
    className?: string
}) {
    return (
        <div className={`w-72 rounded-2xl overflow-hidden border border-white/50 bg-white/90 backdrop-blur-xl shadow-2xl ${className}`}>
            {/* Chrome bar */}
            <div className="flex items-center gap-1.5 px-3 py-2.5 bg-gray-100/90 border-b border-black/5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-green-400" />
                <div className="ml-2.5 flex-1 bg-white rounded text-[10px] text-gray-400 px-2.5 py-0.5 truncate border border-gray-200/80 shadow-inner">
                    {url}
                </div>
            </div>

            {/* Skeleton rows with shimmer */}
            <div className="p-4 space-y-2.5">
                {ROWS.map((w, i) => (
                    <div key={i} className={`relative h-2 ${w} rounded-full bg-gray-200 overflow-hidden`}>
                        <div
                            className="absolute inset-0 rounded-full"
                            style={{
                                background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.85) 50%, transparent 100%)',
                                animation: `shimmer 1.6s ease-in-out infinite`,
                                animationDelay: `${i * 0.15}s`,
                            }}
                        />
                    </div>
                ))}

                {/* Badge */}
                <div className="pt-1">
                    <span className="inline-flex items-center gap-2 bg-brand text-white text-[11px] font-semibold rounded-lg px-3.5 py-1.5 tracking-wide shadow-md">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                        {highlight}
                    </span>
                </div>
            </div>

            <style>{`
                @keyframes shimmer {
                    0%   { transform: translateX(-100%); }
                    100% { transform: translateX(300%); }
                }
            `}</style>
        </div>
    )
}
