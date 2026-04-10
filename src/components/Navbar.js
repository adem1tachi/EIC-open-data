import Link from 'next/link';

export default function Navbar() {
    return (
        <nav className="fixed top-0 left-0 right-0 z-50 glass-card mx-2 mt-2 md:mx-4 md:mt-4 !rounded-2xl md:!rounded-3xl border-white/5">
            <div className="max-w-7xl mx-auto px-6">
                <div className="flex justify-between items-center h-16">
                    <div className="flex items-center">
                        <Link href="/" className="text-xl font-black font-heading text-cyan tracking-tighter hover:glow-text transition-all">
                            OPEN DATA <span className="text-white/20 font-light mx-1">|</span> 2026
                        </Link>
                    </div>
                    <div className="hidden md:flex items-center space-x-10">
                        <Link href="/" className="text-[10px] font-heading font-semibold uppercase tracking-[0.2em] hover:text-cyan transition-colors">
                            Home
                        </Link>
                        <Link href="/feedback" className="text-[10px] font-heading font-semibold uppercase tracking-[0.2em] hover:text-cyan transition-colors">
                            Feedback
                        </Link>
                    </div>
                </div>
            </div>
        </nav>
    );
}
