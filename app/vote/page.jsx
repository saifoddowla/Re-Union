'use client';

import { useState } from 'react';
import SiteShell from '@/components/SiteShell';
import DateVote from '@/components/dashboard/DateVote';
import DateVoteWidget from '@/components/DateVoteWidget';
import Reveal from '@/components/ui/Reveal';
import { Spinner } from '@/components/ui/Bits';
import { useAuth } from '@/lib/auth';

// Dedicated public page for the one-time event-date vote. Logged-in members vote
// through the member endpoint (keyed by their account); guests confirm their
// registered mobile and vote through the public endpoint. Either way the backend
// enforces a single vote per person (unique mobile). A soft animated backdrop +
// staggered reveal give the page a premium, celebratory feel.
export default function VotePage() {
  const { user, loading } = useAuth();
  const [mobile, setMobile] = useState('');
  const [confirmed, setConfirmed] = useState('');

  const startGuest = (e) => {
    e.preventDefault();
    const m = mobile.trim();
    if (m.length >= 11) setConfirmed(m);
  };

  return (
    <SiteShell>
      <div className="relative min-h-screen overflow-hidden pt-24 pb-20">
        {/* Decorative floating backdrop — disabled under prefers-reduced-motion. */}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -left-24 top-16 h-72 w-72 rounded-full bg-forest-200/40 blur-3xl motion-safe:animate-float" />
          <div className="absolute -right-20 top-44 h-80 w-80 rounded-full bg-gold-200/40 blur-3xl motion-safe:animate-float" style={{ animationDelay: '1.5s' }} />
          <div className="absolute bottom-10 left-1/3 h-64 w-64 rounded-full bg-forest-100/50 blur-3xl motion-safe:animate-float" style={{ animationDelay: '3s' }} />
        </div>

        <header className="container-px mb-8 text-center">
          <div className="mx-auto mb-5 grid h-20 w-20 place-items-center rounded-[1.6rem] bg-gradient-to-br from-forest-500 to-forest-700 text-4xl shadow-lift animate-scale-in">
            <span className="motion-safe:animate-float">🗳️</span>
          </div>
          <Reveal>
            <p className="eyebrow justify-center">অনুষ্ঠানের তারিখ</p>
            <h1 className="mt-2 font-display text-4xl font-bold text-ink sm:text-5xl">তারিখ ভোট</h1>
            <p className="mx-auto mt-3 max-w-lg text-ink-muted">
              পুনর্মিলনী অনুষ্ঠানের তারিখ নির্ধারণে আপনার মতামত দিন। প্রতিজন <strong>একবারই</strong> ভোট দিতে পারবেন।
            </p>
          </Reveal>
        </header>

        <div className="mx-auto w-full max-w-2xl px-4 sm:px-6">
          <Reveal delay={120}>
            {loading ? (
              <div className="grid place-items-center py-16"><Spinner /></div>
            ) : user ? (
              // Logged-in member — vote via the account-keyed endpoint.
              <DateVote />
            ) : confirmed ? (
              // Guest — vote via the registered-mobile (public) endpoint.
              <DateVoteWidget mobile={confirmed} title="আপনার পছন্দের তারিখে ভোট দিন 🗳️" />
            ) : (
              <form onSubmit={startGuest} className="card p-6 shadow-lift sm:p-8">
                <h2 className="font-display text-lg font-bold text-ink">ভোট দিতে আপনার রেজিস্টার্ড মোবাইল নম্বর দিন</h2>
                <p className="mt-1.5 text-sm text-ink-muted">
                  যে নম্বর দিয়ে রেজিস্ট্রেশন করেছেন সেটি দিন। সদস্য হলে{' '}
                  <a href="/login" className="font-medium text-forest-700 underline">লগইন</a> করেও ভোট দিতে পারেন।
                </p>
                <div className="mt-3 rounded-2xl border border-gold-200 bg-gold-50/60 px-4 py-3 text-sm text-ink-soft">
                  ⚠️ শুধু <strong>রেজিস্টার্ড সদস্যরাই</strong> ভোট দিতে পারবেন। রেজিস্ট্রেশন না করে থাকলে{' '}
                  <a href="/registration" className="font-semibold text-forest-700 underline">প্রথমে রেজিস্ট্রেশন করুন</a> — এরপর ভোটের অপশন আসবে।
                </div>
                <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                  <input
                    type="tel"
                    inputMode="numeric"
                    className="field flex-1"
                    placeholder="০১XXXXXXXXX"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value.replace(/[^0-9]/g, ''))}
                    maxLength={11}
                  />
                  <button type="submit" disabled={mobile.trim().length < 11} className="btn btn-md btn-primary whitespace-nowrap">
                    এগিয়ে যান
                  </button>
                </div>
              </form>
            )}
          </Reveal>
        </div>
      </div>
    </SiteShell>
  );
}
