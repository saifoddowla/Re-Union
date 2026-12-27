'use client';

import Link from 'next/link';
import Section from '../ui/Section';
import Reveal from '../ui/Reveal';
import { NoticeCard } from '../ui/Cards';
import { EmptyState } from '../ui/Bits';
import useFetch from '@/lib/useFetch';

export default function NoticesPreview() {
  const { data } = useFetch('/notices', { params: { limit: 3 } });
  const notices = data || [];

  return (
    <Section eyebrow="নোটিশ বোর্ড" title="সর্বশেষ বিজ্ঞপ্তি ও ঘোষণা">
      {notices.length ? (
        <div className="grid gap-5 md:grid-cols-3">
          {notices.map((n, i) => (
            <Reveal key={n._id} delay={i * 90}><NoticeCard notice={n} /></Reveal>
          ))}
        </div>
      ) : (
        <EmptyState title="এখনো কোনো নোটিশ প্রকাশ করা হয়নি" />
      )}
      <div className="mt-8 text-center">
        <Link href="/updates" className="btn btn-md btn-ghost">সব নোটিশ দেখুন →</Link>
      </div>
    </Section>
  );
}
