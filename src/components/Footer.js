'use client';

import { usePathname } from 'next/navigation';

export default function Footer() {
    const pathname = usePathname();
    const isFeedbackPage = pathname === '/feedback';

    const designerName = isFeedbackPage ? 'Amine Berkane' : 'Adem Tachi';
    const designerLink = isFeedbackPage
        ? 'https://www.linkedin.com/in/mohamed-amine-berkane-1820a2300?utm_source=share_via&utm_content=profile&utm_medium=member_android'
        : 'https://adem-tachi.netlify.app/';

    return (
        <footer className="py-12 border-t border-white/5 text-center text-[10px] font-heading tracking-[0.3em] text-cyan/30 backdrop-blur-md">
            <div className="max-w-7xl mx-auto px-4">
                <p className="uppercase tracking-[0.2em] opacity-80">
                    Designed with passion by <a href={designerLink} target="_blank" rel="noopener noreferrer" className="text-cyan hover:glow-text transition-all">{designerName}</a> | EIC CLUB
                </p>
                <p className="mt-4 opacity-50 uppercase tracking-widest">OFFICIAL PARTNER: <span className="text-gold">L&apos;ALGÉRIENNE VIE</span></p>
            </div>
        </footer>
    );
}
