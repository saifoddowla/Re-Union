'use client';

import SiteShell from '@/components/SiteShell';
import PageHero from '@/components/ui/PageHero';
import Section from '@/components/ui/Section';
import Reveal from '@/components/ui/Reveal';
import { SponsorCard } from '@/components/ui/Cards';
import { EmptyState, Spinner } from '@/components/ui/Bits';
import useFetch from '@/lib/useFetch';
import { useSettings } from '@/lib/settings';
import { TIER_LABELS } from '@/lib/site';
import { toBn } from '@/lib/format';

const TIERS = ['platinum', 'gold', 'silver', 'community'];
const TIER_ICON = { platinum: '🏆', gold: '🥇', silver: '🥈', community: '🤝' };

const SPONSOR_TIERS = [
  { name: 'Platinum', price: '৳১,০০,০০০+', perks: 'লোগো, স্টেজ ব্যানার, প্রধান অতিথি' },
  { name: 'Gold', price: '৳৫০,০০০+', perks: 'লোগো, ব্যানার, ওয়েবসাইট উল্লেখ' },
  { name: 'Silver', price: '৳২৫,০০০+', perks: 'লোগো, ওয়েবসাইট উল্লেখ' },
];

export default function SponsorsPage() {
  const { settings: SITE } = useSettings();
  const { data, loading } = useFetch('/sponsors');
  const sponsors = data || [];

  return (
    <SiteShell>
      <PageHero eyebrow="স্পন্সর ও পার্টনার" title="আমাদের সম্মানিত পৃষ্ঠপোষক" subtitle="যাঁদের উদার সহযোগিতায় পুনর্মিলনী ২০২৬ বাস্তবে রূপ নিচ্ছে।" />
      <Section>
        {loading ? (
          <div className="py-20 text-center"><Spinner /></div>
        ) : (
          <div className="space-y-14">
            {sponsors.length > 0 && TIERS.map((tier) => {
              const list = sponsors.filter((s) => s.tier === tier);
              if (!list.length) return null;
              return (
                <div key={tier}>
                  <Reveal className="mb-6 flex items-center gap-3">
                    <span className="text-2xl">{TIER_ICON[tier]}</span>
                    <h2 className="font-display text-xl font-semibold text-forest-700">{TIER_LABELS[tier]}</h2>
                    <span className="chip bg-forest-50 text-forest-700 ring-1 ring-forest-100">{toBn(list.length)}টি</span>
                  </Reveal>
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {list.map((s, i) => <Reveal key={s._id} delay={(i % 3) * 70}><SponsorCard sponsor={s} /></Reveal>)}
                  </div>
                </div>
              );
            })}

            {!sponsors.length && <EmptyState icon="🤝" title="এখনো কোনো স্পন্সর যুক্ত হয়নি" />}

            {/* Become a sponsor — CTA panel */}
            <Reveal className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-forest-800 to-forest-900 p-8 text-center shadow-lift ring-1 ring-forest-900/40 sm:p-12">
              <div className="text-4xl">🤝</div>
              <h2 className="mt-3 font-display text-2xl font-bold text-gold-200">স্পন্সর হতে চান?</h2>
              <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-forest-50/80">
                আপনার প্রতিষ্ঠানকে পুনর্মিলনী ২০২৬-এর স্পন্সর হিসেবে যুক্ত করে ৩০০+ প্রাক্তন শিক্ষার্থীর সামনে আপনার ব্র্যান্ড তুলে ধরুন।
              </p>
              <div className="mx-auto mt-8 grid max-w-3xl gap-4 sm:grid-cols-3">
                {SPONSOR_TIERS.map((t) => (
                  <div key={t.name} className="rounded-2xl bg-white/5 p-5 ring-1 ring-white/10">
                    <div className="font-display text-base font-bold text-white">{t.name}</div>
                    <div className="mt-1 font-display text-xl font-bold text-gold-200">{t.price}</div>
                    <div className="mt-1 text-xs text-forest-50/70">{t.perks}</div>
                  </div>
                ))}
              </div>
              <a href={`tel:${SITE.phone}`} className="mt-8 inline-block rounded-full bg-gold-300 px-7 py-3 font-semibold text-forest-900 shadow-soft transition-all hover:bg-gold-400 hover:-translate-y-0.5">
                এখনই যোগাযোগ করুন: {SITE.phone}
              </a>
            </Reveal>
          </div>
        )}
      </Section>
    </SiteShell>
  );
}
