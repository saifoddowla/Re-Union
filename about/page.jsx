'use client';

import SiteShell from '@/components/SiteShell';
import PageHero from '@/components/ui/PageHero';
import Section from '@/components/ui/Section';
import Reveal from '@/components/ui/Reveal';
import LeaderMessages from '@/components/home/LeaderMessages';
import useFetch from '@/lib/useFetch';
import { useSettings } from '@/lib/settings';
import { toBn } from '@/lib/format';

const GOALS = [
  { icon: '🤝', title: 'পুনর্মিলন', text: 'দীর্ঘ বিচ্ছেদের পর পুরোনো বন্ধু ও সহপাঠীদের সাথে মিলিত হওয়া এবং শৈশবের স্মৃতি রোমন্থন করা।' },
  { icon: '🏫', title: 'বিদ্যালয় উন্নয়ন', text: 'প্রাক্তন শিক্ষার্থীদের সম্মিলিত প্রচেষ্টায় বিদ্যালয়ের অবকাঠামো ও শিক্ষার মান উন্নয়নে অবদান রাখা।' },
  { icon: '🌐', title: 'যোগাযোগ নেটওয়ার্ক', text: 'প্রাক্তন শিক্ষার্থীদের মধ্যে একটি সুদৃঢ় যোগাযোগ নেটওয়ার্ক গড়ে তোলা যা ভবিষ্যতে কাজে আসবে।' },
  { icon: '💡', title: 'মেধাবী শিক্ষার্থী সহায়তা', text: 'মেধাবী কিন্তু আর্থিকভাবে অসচ্ছল শিক্ষার্থীদের বৃত্তি প্রদানের একটি তহবিল গঠন করা।' },
  { icon: '🎭', title: 'সাংস্কৃতিক চর্চা', text: 'বিদ্যালয়ের সাংস্কৃতিক ঐতিহ্য বজায় রাখা এবং নতুন প্রজন্মের মধ্যে ছড়িয়ে দেওয়া।' },
  { icon: '📚', title: 'ভবিষ্যৎ পরিকল্পনা', text: 'এই পুনর্মিলনীকে কেন্দ্র করে একটি স্থায়ী অ্যালামনাই পোর্টাল ও নেটওয়ার্ক গঠন করা।' },
];

export default function AboutPage() {
  const { settings: SITE } = useSettings();
  const { data } = useFetch('/committee');
  const committee = data || [];

  return (
    <SiteShell>
      <PageHero eyebrow="পুনর্মিলনী ২০২৬" title="আমাদের সম্পর্কে" subtitle={`${SITE.schoolName} — ${SITE.location}`} />

      {/* History */}
      <Section eyebrow="ঐতিহ্য" title="বিদ্যালয়ের ইতিহাস">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <Reveal className="space-y-4 text-[17px] leading-relaxed text-ink-soft">
            <p>{SITE.schoolName} {toBn(SITE.established)} সালে প্রতিষ্ঠিত হয়। সরিষাবাড়ী উপজেলার শিক্ষা বিস্তারে এই প্রতিষ্ঠান দীর্ঘ পাঁচ দশকেরও বেশি সময় ধরে অগ্রণী ভূমিকা পালন করে আসছে।</p>
            <p>অসংখ্য কৃতী শিক্ষার্থী এখান থেকে শিক্ষা গ্রহণ করে দেশ-বিদেশে সুনামের সাথে কর্মরত আছেন। চিকিৎসক, প্রকৌশলী, শিক্ষক, ব্যবসায়ী, সরকারি কর্মকর্তা — প্রতিটি ক্ষেত্রে আমাদের প্রাক্তন শিক্ষার্থীদের সরব উপস্থিতি।</p>
            <p>এই পুনর্মিলনী সেই গৌরবময় ঐতিহ্যকে উদযাপন করার এক অনন্য সুযোগ।</p>
          </Reveal>
          <Reveal delay={120} className="grid grid-cols-2 gap-4">
            {[
              { n: toBn(SITE.established), l: 'প্রতিষ্ঠা সাল' },
              { n: `${toBn(2026 - SITE.established)}+`, l: 'বছরের ঐতিহ্য' },
              { n: '১২+', l: 'অংশগ্রহণকারী ব্যাচ' },
              { n: '৩,০০০+', l: 'প্রাক্তন শিক্ষার্থী' },
            ].map((s) => (
              <div key={s.l} className="card flex flex-col items-center justify-center p-7 text-center">
                <span className="font-display text-3xl font-bold text-forest-600">{s.n}</span>
                <span className="mt-1 text-sm text-ink-muted">{s.l}</span>
              </div>
            ))}
          </Reveal>
        </div>
      </Section>

      {/* Leadership messages (dynamic — same cards as the homepage) */}
      <LeaderMessages />

      {/* Vision — solid green panel */}
      <section className="py-16 sm:py-20 lg:py-24">
        <div className="container-px">
          <Reveal className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-forest-800 to-forest-900 p-8 shadow-lift ring-1 ring-forest-900/40 sm:p-12">
            <h2 className="font-display text-2xl font-bold text-gold-200 sm:text-3xl">পুনর্মিলনীর লক্ষ্য ও উদ্দেশ্য</h2>
            <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {GOALS.map((g, i) => (
                <Reveal key={g.title} delay={(i % 3) * 90} className="rounded-2xl bg-white/5 p-6 ring-1 ring-white/10 transition-colors hover:bg-white/10">
                  <div className="text-3xl">{g.icon}</div>
                  <h3 className="mt-3 font-display text-lg font-semibold text-gold-200">{g.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-forest-50/80">{g.text}</p>
                </Reveal>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Committee */}
      <Section eyebrow="আয়োজক কমিটি" title="যাঁরা নেতৃত্বে আছেন" center>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {committee.map((m, i) => (
            <Reveal key={m._id} delay={(i % 4) * 80} className="card card-hover p-6 text-center">
              <div className="mx-auto mb-4 grid h-20 w-20 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-forest-100 to-forest-50 text-3xl ring-1 ring-forest-100">
                {m.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={m.photo} alt={m.name} className="h-full w-full object-cover" />
                ) : '👤'}
              </div>
              <div className="chip mx-auto mb-2 bg-gold-50 text-gold-700">{m.role}</div>
              <h3 className="font-display font-semibold text-ink">{m.name}</h3>
              {m.designation && <p className="mt-1 text-xs text-ink-muted">{m.designation}</p>}
              {m.batch && <p className="text-xs text-ink-faint">ব্যাচ: {toBn(m.batch)}</p>}
            </Reveal>
          ))}
        </div>
      </Section>
    </SiteShell>
  );
}
