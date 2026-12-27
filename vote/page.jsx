'use client';

import SiteShell from '@/components/SiteShell';
import DateVote from '@/components/dashboard/DateVote';
import PublicVoteWidget from '@/components/PublicVoteWidget';
import Reveal from '@/components/ui/Reveal';
import { Spinner } from '@/components/ui/Bits';
import { useAuth } from '@/lib/auth';

// Dedicated OPEN voting page. Anyone — member or not, registered or not — casts a
// single vote (নাম / ফোন / ব্যাচ) and sees the live results afterwards. Logged-in
// members vote through their account-keyed widget (which shows their prior vote);
// everyone else uses the open ballot. The backend enforces one vote per phone.
export default function VotePage() {
  const { user, loading } = useAuth();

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
              পুনর্মিলনী অনুষ্ঠানের তারিখ নির্ধারণে আপনার মতামত দিন। সদস্য হোন বা না হোন — যে কেউ <strong>একবার</strong> ভোট দিতে পারবেন, আর ভোট দেওয়ার পরেই লাইভ ফলাফল দেখতে পাবেন।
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
            ) : (
              // Anyone else — the open ballot (no login, no registration needed).
              <PublicVoteWidget title="আপনার পছন্দের তারিখে ভোট দিন 🗳️" />
            )}
          </Reveal>
        </div>
      </div>
    </SiteShell>
  );
}
