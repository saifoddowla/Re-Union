'use client';

import Link from 'next/link';
import Section from '../ui/Section';
import Reveal from '../ui/Reveal';
import { SponsorCard } from '../ui/Cards';
import useFetch from '@/lib/useFetch';

export default function SponsorsPreview() {
  const { data } = useFetch('/sponsors');
  const sponsors = (data || []).filter((s) => s.tier !== 'community').slice(0, 8);

  return (
    <Section
      eyebrow="আমাদের স্পন্সর"
      title="যাঁদের সহযোগিতায় এই আয়োজন"
      subtitle="স্থানীয় ও জাতীয় প্রতিষ্ঠানের উদার সহযোগিতায় পুনর্মিলনী ২০২৬ সম্ভব হচ্ছে।"
      center
      className="bg-white"
    >
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {sponsors.map((s, i) => (
          <Reveal key={s._id} delay={i * 70}><SponsorCard sponsor={s} /></Reveal>
        ))}
      </div>
      <div className="mt-10 text-center">
        <Link href="/sponsors" className="btn btn-md btn-ghost">সকল স্পন্সর ও পার্টনার →</Link>
      </div>
    </Section>
  );
}
