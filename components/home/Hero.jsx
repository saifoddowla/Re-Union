'use client';

import Link from 'next/link';
import Countdown from '../Countdown';
import { useSettings } from '@/lib/settings';
import useFetch from '@/lib/useFetch';
import { toBn, bnTakaCompact } from '@/lib/format';

function MiniStat({ value, label }) {
  return (
    <div className="text-center">
      <div className="font-display text-2xl font-bold text-white sm:text-3xl">{value}</div>
      <div className="text-xs text-gold-200/80">{label}</div>
    </div>
  );
}

export default function Hero() {
  const { settings: SITE } = useSettings();
  const { data } = useFetch('/stats/overview');
  const o = data || {};

  return (
    <section className="relative overflow-hidden bg-forest-700 pt-[var(--header-h)] text-white">
      {/* Layered atmosphere */}
      <div className="absolute inset-0 bg-mesh-forest" aria-hidden />
      <div className="absolute inset-0 texture-dots opacity-25" aria-hidden />
      <div className="absolute -left-32 top-20 h-96 w-96 rounded-full bg-forest-400/20 blur-3xl animate-float" aria-hidden />
      <div className="absolute -right-24 top-40 h-80 w-80 rounded-full bg-gold-400/15 blur-3xl" aria-hidden />

      <div className="container-px relative grid items-center gap-12 py-16 lg:grid-cols-12 lg:py-24">
        {/* Left: copy */}
        <div className="lg:col-span-7">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-gold-200 ring-1 ring-white/15 backdrop-blur animate-fade-in">
            📍 {SITE.location} · 📅 {SITE.eventDateLabel}
          </span>

          <h1 className="mt-6 font-display text-5xl font-bold leading-[1.04] tracking-tightest sm:text-6xl lg:text-7xl">
            {/* Explicit white — the global h1 ink color would otherwise render this
                dark-on-dark over the forest hero. */}
            <span className="block text-white animate-fade-up" style={{ animationDelay: '60ms' }}>{SITE.heroTitleLine1}</span>
            <span className="block text-gradient-gold animate-fade-up" style={{ animationDelay: '160ms' }}>{SITE.heroTitleLine2}</span>
          </h1>

          <p className="mt-5 max-w-xl text-lg text-white/80 animate-fade-up" style={{ animationDelay: '260ms' }}>
            {SITE.heroSubtitle || `${SITE.schoolName} — `}<span className="font-display italic text-gold-200">“{SITE.slogan}”</span>
          </p>

          <div className="mt-8 flex flex-wrap gap-3 animate-fade-up" style={{ animationDelay: '360ms' }}>
            <Link href="/registration" className="btn btn-lg btn-gold">রেজিস্ট্রেশন করুন →</Link>
            <Link href="/login" className="btn btn-lg btn-dark">লগইন করুন</Link>
          </div>

          {/* Inline mini stats */}
          <div className="mt-12 grid max-w-lg grid-cols-2 gap-4 border-t border-white/10 pt-6 sm:grid-cols-4 animate-fade-up" style={{ animationDelay: '460ms' }}>
            <MiniStat value={toBn(o.totalRegistrations ?? 0)} label="রেজিস্ট্রেশন" />
            <MiniStat value={toBn(o.totalBatches ?? 0)} label="ব্যাচ" />
            <MiniStat value={bnTakaCompact(o.totalFund ?? 0)} label="ফান্ড" />
            <MiniStat value={toBn(o.totalSponsors ?? 0)} label="স্পন্সর" />
          </div>
        </div>

        {/* Right: countdown card */}
        <div className="lg:col-span-5">
          <div className="relative rounded-4xl border border-white/15 bg-white/[0.07] p-7 shadow-lift backdrop-blur-xl animate-scale-in" style={{ animationDelay: '320ms' }}>
            <div className="absolute -top-3 left-7 rounded-full bg-gold-300 px-4 py-1 text-xs font-bold text-forest-900 shadow-glow">
              পুনর্মিলনী শুরু হতে বাকি
            </div>
            <Countdown target={o.eventDate || '2026-07-19T10:00:00+06:00'} dark />
            <div className="mt-6 flex items-center justify-between rounded-2xl bg-forest-900/40 px-4 py-3 text-sm">
              <span className="text-white/70">রেজিস্ট্রেশন ফি</span>
              <span className="font-display text-xl font-bold text-gold-200">৳{toBn(SITE.registrationFee)}</span>
            </div>
            <div className="mt-3 flex items-center gap-2 text-xs text-white/60">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold-300 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-gold-300" />
              </span>
              লাইভ — আজ {toBn(o.todayRegistrations ?? 0)} জন রেজিস্ট্রেশন করেছেন
            </div>
          </div>
        </div>
      </div>

      <div className="h-12 bg-gradient-to-b from-transparent to-canvas" aria-hidden />
    </section>
  );
}
