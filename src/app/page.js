'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { supabase } from '@/lib/supabase';

export default function Home() {
  const [timeLeft, setTimeLeft] = useState("96:00:00");
  const [missionStart, setMissionStart] = useState(null);
  const [activeDay, setActiveDay] = useState('01');

  const timeline = [
    // Thursday Day 1
    { day: "01", event: "Opening Ceremony", time: "10:00 AM - 11:00 AM", status: "Scheduled" },
    { day: "01", event: "Panel Discussion", time: "11:00 AM - 12:00 PM", status: "Scheduled" },
    { day: "01", event: "Lunch Break", time: "12:00 PM - 01:00 PM", status: "Scheduled" },
    { day: "01", event: "Workshops 01 and 02", time: "01:00 PM - 03:00 PM", status: "Scheduled" },
    { day: "01", event: "Workshop 3", time: "03:00 PM - 05:00 PM", status: "Scheduled" },

    // Friday Day 2
    { day: "02", event: "Workshop 4 & 5", time: "02:00 PM - 04:00 PM", status: "Scheduled" },
    { day: "02", event: "Coffee Break", time: "04:00 PM - 04:30 PM", status: "Scheduled" },
    { day: "02", event: "Continuation of Workshop 4", time: "04:30 PM - 06:30 PM", status: "Scheduled" },
    { day: "02", event: "Continued Workshop 5", time: "06:30 PM - 08:30 PM", status: "Scheduled" },
    { day: "02", event: "Dinner", time: "08:30 PM - 09:30 PM", status: "Scheduled" },
    { day: "02", event: "Ice Breaking", time: "09:30 PM - 10:30 PM", status: "Scheduled" },
    { day: "02", event: "Launch of the Problem Statement", time: "10:30 PM", status: "Scheduled" },
    { day: "02", event: "Work Session", time: "11:00 PM", status: "Scheduled" },

    // Saturday Day 3
    { day: "03", event: "Work Session", time: "12:00 AM - 08:00 AM", status: "Scheduled" },
    { day: "03", event: "Breakfast", time: "08:00 AM - 08:30 AM", status: "Scheduled" },
    { day: "03", event: "Work Session", time: "08:30 AM - 11:00 AM", status: "Scheduled" },
    { day: "03", event: "Submission of Participants’ Work", time: "11:00 AM", status: "Scheduled" },

    // Sunday Day 4
    { day: "04", event: "Check-in", time: "01:30 PM - 02:00 PM", status: "Scheduled" },
    { day: "04", event: "Opening Speech", time: "02:00 PM - 02:30 PM", status: "Scheduled" },
    { day: "04", event: "Project Presentations", time: "02:30 PM - 05:00 PM", status: "Scheduled" },
    { day: "04", event: "Coffee Break", time: "05:00 PM - 06:00 PM", status: "Scheduled" },
    { day: "04", event: "Reception of AGLIC Guests", time: "06:00 PM - 06:30 PM", status: "Scheduled" },
    { day: "04", event: "Announcement of Winners", time: "06:30 PM - 07:30 PM", status: "Scheduled" },
    { day: "04", event: "Prize Distribution", time: "07:30 PM - 08:00 PM", status: "Scheduled" },
    { day: "04", event: "Dinner / Musical Break", time: "08:00 PM - 09:30 PM", status: "Scheduled" },
  ];

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    // Temporary solution: Hardcoded mission start time
    const hardcodedStart = new Date('2026-04-16T10:00:00');
    setMissionStart(hardcodedStart);

    // Still trying to fetch in background in case we want to revert easily
    const { data, error } = await supabase.from('settings').select('mission_start_time').single();
    if (data?.mission_start_time) {
      // setMissionStart(new Date(data.mission_start_time)); // Overridden by hardcoded value
    }
  };

  useEffect(() => {
    if (!missionStart) return;

    const timer = setInterval(() => {
      const now = new Date();
      const difference = missionStart - now;

      if (difference <= 0) {
        setTimeLeft("00:00:00");
        clearInterval(timer);
        return;
      }

      const hours = Math.floor(difference / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      setTimeLeft(
        `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
      );
    }, 1000);

    return () => clearInterval(timer);
  }, [missionStart]);

  return (
    <div className="space-y-40 pb-40 px-4 md:px-0">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--cyan)_0%,_transparent_70%)] opacity-5"></div>
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-12 items-center relative z-10">
          <div className="text-left">
            <div className="tag-pill mb-8 inline-block animate-pulse text-cyan border-cyan/30">
              Welcome to Open Data 2026
            </div>
            <h1 className="text-4xl sm:text-6xl md:text-8xl font-black font-heading mb-8 leading-[0.9] tracking-tighter">
              OPEN <span className="text-cyan glow-text">DATA</span><br />
              <span className="text-magenta">HACKATHON</span>
            </h1>
            <p className="text-lg md:text-xl text-foreground-muted mb-12 max-w-xl leading-relaxed font-tech">
              A thrilling event where data science enthusiasts, developers, analysts, & engineers team up to crush challenges real-world against the clock! Happening 16-19 April at the National School of Statistics and Applied Economics (ex-INPS), Kolea.
            </p>
            <div className="flex flex-wrap gap-6">
              <Link href="/feedback" className="btn-neon">
                FEEDBACKS
              </Link>
              <Link href="#about" className="glass-card px-10 py-4 font-heading font-bold text-sm tracking-widest hover:border-white/20 transition-all">
                ABOUT
              </Link>
            </div>
          </div>
          <div className="relative group perspective-1000">
            <div className="absolute -inset-10 bg-gradient-to-r from-cyan/20 to-magenta/20 blur-[100px] opacity-50 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative animate-float">
              <Image
                src="/cyber-cube-v1.png"
                alt="Cyber Data Cube"
                width={600}
                height={600}
                priority
                className="w-full h-auto rounded-[2rem] md:rounded-[3rem] shadow-[0_0_80px_rgba(6,182,212,0.3)] animate-pulse"
              />
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="max-w-7xl mx-auto px-6 transition-all">
        <div className="grid md:grid-cols-2 gap-12 md:gap-24 items-center">
          <div className="order-2 md:order-1">
            <div className="w-16 h-1 bg-cyan mb-10 shadow-[0_0_15px_var(--cyan)]"></div>
            <h2 className="text-5xl font-black font-heading mb-4 tracking-tight">EIC Club</h2>
            <h3 className="text-2xl font-bold font-heading mb-10 text-cyan opacity-80 uppercase tracking-widest">Leadership in Innovation</h3>
            <p className="text-foreground-muted leading-loose mb-12 text-lg font-tech">
              This event is organized by EIC Club, the premier scientific club at ENSSEA Kolea.
              With over 11 years of excellence in hosting high-impact tech events, we are proud
              to present the 4th edition of the Open Data Hackathon.
            </p>
            <div className="glass-card p-10 border-l-4 border-l-magenta relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity text-magenta">
                <svg className="w-20 h-20" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L2 7L12 12L22 7L12 2Z" /></svg>
              </div>
              <h3 className="font-black font-heading text-magenta mb-6 tracking-[0.3em] italic">EIC CLUB</h3>
              <p className="text-sm text-foreground-muted leading-relaxed uppercase tracking-widest font-tech">
                EIC UN JOUR, EIC POUR TOUJOURS
              </p>
            </div>
          </div>
          <div className="order-1 md:order-2">
            <div className="glass-card aspect-square relative flex items-center justify-center group overflow-hidden border-white/5">
              <div className="absolute inset-0 bg-gradient-to-br from-cyan/10 to-magenta/10 opacity-0 group-hover:opacity-100 transition-all duration-700"></div>
              <div className="text-center z-10 flex flex-col items-center p-4">
                <div className="text-4xl sm:text-5xl md:text-7xl font-black font-heading text-cyan mb-4 animate-pulse">
                  {timeLeft}
                </div>
                <div className="text-[10px] md:text-xs font-heading tracking-[0.5em] md:tracking-[1em] text-white/30 uppercase mb-8">
                  Mission Start Countdown
                </div>
              </div>
              <div className="absolute top-0 left-0 w-full h-full border-[1px] border-white/5 scale-[0.9] pointer-events-none"></div>
              <div className="absolute top-0 left-0 w-full h-full border-[1px] border-white/5 scale-[0.8] pointer-events-none"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Sponsor Spotlight */}
      <section className="relative py-40">
        <div className="absolute inset-0 bg-purple-600/5 blur-[150px]"></div>
        <div className="max-w-7xl mx-auto px-6 text-center relative z-10">
          <h2 className="text-[10px] font-black font-heading text-gold tracking-[1em] mb-20 uppercase opacity-60">The Official Partner of This Event</h2>

          <Link href="https://lalgeriennevie.dz/" target="_blank" className="block group max-w-4xl mx-auto">
            <div className="relative p-1 glass-card !rounded-[2rem] md:!rounded-[3rem] border-white/10 hover:border-gold/40 transition-all duration-500 overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.6)] group-hover:scale-[1.02] transform">
              {/* Internal Glass Highlight */}
              <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none"></div>

              <div className="relative flex flex-col md:flex-row items-center gap-10 p-6 md:p-12 z-10 backdrop-blur-3xl">
                {/* Left Side: Icon Holder (Antique Gold/Olive Finish) */}
                <div className="w-48 h-48 md:w-56 md:h-56 flex-shrink-0 bg-gradient-to-br from-[#c5a059] to-[#556b2f] rounded-[2rem] p-8 shadow-[inset_0_4px_10px_rgba(0,0,0,0.4),0_10px_30px_rgba(0,0,0,0.3)] border border-white/20 flex items-center justify-center group-hover:rotate-3 transition-transform duration-500">
                  <div className="relative w-full h-full">
                    <Image
                      src="/spo-logo.png"
                      alt="L'Algérienne Vie"
                      fill
                      className="object-contain filter brightness-125 drop-shadow-lg"
                    />
                  </div>
                </div>

                {/* Right Side: Typography */}
                <div className="text-center md:text-left">
                  <div className="text-2xl md:text-3xl lg:text-4xl font-black font-heading bg-gradient-to-r from-[#8b8000] via-[#fff5d6] to-[#8b8000] bg-clip-text text-transparent tracking-[0.2em] mb-2 uppercase drop-shadow-[0_2px_10px_rgba(255,215,0,0.3)] animate-shine">
                    OUR PARTNER
                  </div>
                  <div className="text-2xl md:text-3xl lg:text-4xl font-black font-heading text-white tracking-tighter leading-tight mb-4">
                    L&apos;ALGÉRIENNE <span className="text-gold italic glow-text block md:inline">VIE</span>
                  </div>
                  <div className="h-px w-32 bg-gradient-to-r from-gold/50 to-transparent mb-6 mx-auto md:mx-0"></div>
                  <div className="space-y-4">
                    <p className="text-base md:text-lg text-foreground-muted font-tech tracking-wide italic leading-relaxed max-w-xl">
                      "L'Algérienne Vie is a leading Algerian life insurance company that supports youth initiatives and promotes innovation through its partnerships. We sincerely thank them for their valuable support and contribution to making this event possible."
                    </p>
                    <p dir="rtl" className="text-sm md:text-base text-gold/60 font-arabic leading-loose max-w-xl text-right">
                      "تُعد الجزائرية للحياة شركة رائدة في مجال التأمين على الحياة في الجزائر، حيث تدعم المبادرات الشبابية وتعزز الابتكار من خلال شراكاتها. نتوجه إليهم بخالص الشكر على دعمهم القيم ومساهمتهم في إنجاح هذا الحدث."
                    </p>
                  </div>
                </div>
              </div>

              {/* Decorative Corner Glow */}
              <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-gold/10 blur-3xl group-hover:bg-gold/20 transition-all"></div>
            </div>
          </Link>
        </div>
      </section>

      {/* Timeline */}
      <section className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-center mb-12 md:mb-24 gap-8">
          <div>
            <h2 className="text-5xl font-black font-heading tracking-tight mb-4 uppercase underline-offset-8 decoration-cyan decoration-4">Mission Schedule</h2>
            <h3 className="text-2xl font-bold font-heading text-cyan opacity-80 uppercase tracking-widest">Chronological Operations</h3>
          </div>
          <div className="flex flex-wrap justify-center bg-white/5 p-1 rounded-2xl border border-white/10 backdrop-blur-xl w-full sm:w-auto self-center">
            {['01', '02', '03', '04'].map((day) => (
              <button
                key={day}
                onClick={() => setActiveDay(day)}
                className={`px-4 py-2 sm:px-6 sm:py-3 rounded-xl font-bold font-heading transition-all text-sm sm:text-base ${activeDay === day ? 'bg-cyan text-bg-midnight shadow-[0_0_20px_rgba(6,182,212,0.4)]' : 'text-white/40 hover:text-white'}`}
              >
                DAY {day}
              </button>
            ))}
          </div>
        </div>
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
          {timeline.filter(item => item.day === activeDay).map((item, index) => (
            <div key={index} className="glass-card p-6 md:p-10 group relative overflow-hidden border-t-2 border-t-cyan/20 hover:border-t-cyan flex flex-col justify-between h-full min-h-[250px] animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="absolute -right-6 -bottom-6 md:-right-10 md:-bottom-10 text-white/5 text-[6rem] md:text-[10rem] font-black font-heading group-hover:text-cyan/10 transition-all pointer-events-none">
                {item.day}
              </div>
              <div>
                <div className="flex justify-between items-center mb-8">
                  <div className="text-cyan font-heading text-[10px] uppercase tracking-[0.4em]">DAY {item.day}</div>
                  <div className="text-[8px] font-heading px-2 py-1 border border-white/10 rounded-md opacity-40 uppercase">{item.status}</div>
                </div>
                <h3 className="text-2xl font-bold font-heading mb-10 text-white group-hover:glow-text transition-all leading-tight">{item.event}</h3>
              </div>
              <div className="flex items-center">
                <span className="text-[10px] font-heading font-black uppercase tracking-[0.2em] bg-white/5 px-6 py-3 rounded-xl border border-white/10 group-hover:border-cyan/30 transition-all">{item.time}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer / Social Links */}
      <footer className="max-w-7xl mx-auto px-6 py-20 border-t border-white/5">
        <div className="flex flex-col md:flex-row justify-between items-center gap-12">
          <div className="text-left">
            <div className="text-3xl font-black font-heading mb-4 tracking-tighter">
              EIC <span className="text-cyan">CLUB</span> ENSSEA
            </div>
            <p className="text-foreground-muted text-sm font-tech max-w-sm opacity-60 leading-relaxed">
              Economic Ingenious Club - The first scientific club at ENSSEA.
              Join us, connect, and be part of the journey.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-8">
            <SocialLink
              href="https://www.instagram.com/economicingeniousclub?igsh=MWxldXB4ajR2OHN6MQ=="
              label="Instagram"
              icon={<path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />}
            />
            <SocialLink
              href="https://www.facebook.com/EIC.ENSSEA"
              label="Facebook"
              icon={<path d="M22.675 0h-21.35c-.732 0-1.325.593-1.325 1.325v21.351c0 .731.593 1.324 1.325 1.324h11.495v-9.294h-3.128v-3.622h3.128v-2.671c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12v9.293h6.116c.73 0 1.323-.593 1.323-1.324v-21.35c0-.732-.593-1.325-1.325-1.325z" />}
            />
            <SocialLink
              href="https://www.linkedin.com/company/c-economic-ingenious-club/"
              label="LinkedIn"
              icon={<path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />}
            />
            <SocialLink
              href="mailto:eic.enssea@gmail.com"
              label="Email"
              icon={<path d="M0 3v18h24v-18h-24zm21.518 2l-9.518 7.713-9.518-7.713h19.036zm-19.518 14v-11.817l10 8.104 10-8.104v11.817h-20z" />}
            />
            <SocialLink
              href="https://maps.app.goo.gl/W1HsTBUL1yxaFpCf9?g_st=ac"
              label="Location"
              icon={<path d="M12 0c-4.198 0-8 3.403-8 7.602 0 4.198 3.469 9.21 8 16.398 4.531-7.188 8-12.2 8-16.398 0-4.199-3.801-7.602-8-7.602zm0 11c-1.657 0-3-1.343-3-3s1.343-3 3-3 3 1.343 3 3-1.343 3-3 3z" />}
            />
          </div>
        </div>
      </footer>
    </div>
  );
}

function SocialLink({ href, icon, label }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col items-center gap-3 transition-all"
    >
      <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:border-cyan/50 group-hover:bg-cyan/10 group-hover:shadow-[0_0_20px_rgba(6,182,212,0.2)] transition-all transform group-hover:-translate-y-1">
        <svg
          viewBox="0 0 24 24"
          className="w-6 h-6 fill-white/80 group-hover:fill-cyan transition-colors"
        >
          {icon}
        </svg>
      </div>
      <span className="text-[9px] font-heading font-black uppercase tracking-widest text-white/30 group-hover:text-cyan transition-colors">
        {label}
      </span>
    </a>
  );
}
