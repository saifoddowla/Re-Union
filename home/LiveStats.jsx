'use client';

import StatCard from '../ui/StatCard';
import Reveal from '../ui/Reveal';
import useFetch from '@/lib/useFetch';

export default function LiveStats() {
  const { data } = useFetch('/stats/overview');
  const o = data || {};
  const cards = [
    { icon: '👥', label: 'মোট রেজিস্ট্রেশন', value: o.totalRegistrations ?? 0, accent: 'forest' },
    { icon: '🎓', label: 'মোট ব্যাচ', value: o.totalBatches ?? 0, accent: 'gold' },
    { icon: '💰', label: 'মোট ফান্ড', value: o.totalFund ?? 0, accent: 'forest', format: 'takaCompact' },
    { icon: '🤝', label: 'মোট স্পন্সর', value: o.totalSponsors ?? 0, accent: 'blue' },
  ];

  return (
    <section className="py-16 sm:py-20 lg:py-24">
      <div className="container-px">
        {/* Highlighted colour band */}
        <div className="relative overflow-hidden rounded-[2rem] border border-forest-100 bg-gradient-to-br from-forest-50 via-white to-amber-50 px-6 py-14 shadow-soft sm:px-12 sm:py-16">
          <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-gold-300/25 blur-3xl" aria-hidden />
          <div className="absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-forest-600/10 blur-3xl" aria-hidden />

          <div className="relative">
            <Reveal className="mx-auto mb-10 max-w-2xl text-center">
              <span className="mb-3 inline-flex items-center justify-center gap-2 text-sm font-semibold uppercase tracking-wider text-forest-600">
                <span className="h-px w-6 bg-gold-400" />
                লাইভ পরিসংখ্যান
              </span>
              <h2 className="font-display text-3xl font-bold leading-[1.1] text-forest-700 sm:text-4xl lg:text-[2.6rem]">
                বাস্তব সময়ের পরিসংখ্যান
              </h2>
              <p className="mt-4 text-[17px] leading-relaxed text-ink-muted">
                ডাটাবেজের সাথে সংযুক্ত — প্রতিটি নতুন রেজিস্ট্রেশন ও অনুদানে স্বয়ংক্রিয়ভাবে হালনাগাদ হয়।
              </p>
            </Reveal>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {cards.map((c, i) => (
                <Reveal key={c.label} delay={i * 90}>
                  <StatCard {...c} />
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
