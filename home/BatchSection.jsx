'use client';

import Link from 'next/link';
import Section from '../ui/Section';
import Reveal from '../ui/Reveal';
import { ProgressBar } from '../ui/Bits';
import { BatchBar } from '../charts/Charts';
import useFetch from '@/lib/useFetch';
import { toBn } from '@/lib/format';

export default function BatchSection() {
  const { data } = useFetch('/stats/batch-participation');
  const batches = data || [];

  return (
    <Section
      eyebrow="ব্যাচভিত্তিক অংশগ্রহণ"
      title="প্রতিটি ব্যাচের অগ্রগতি"
      subtitle="১৯৮৫ থেকে বর্তমান — কোন ব্যাচ কতজন অংশ নিচ্ছেন, এক নজরে।"
    >
      <Reveal className="card p-6">
        {batches.length ? <BatchBar data={batches} /> : <p className="py-10 text-center text-sm text-ink-muted">তথ্য লোড হচ্ছে…</p>}
      </Reveal>

      <Reveal delay={120} className="card mt-6 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-hairline bg-forest-50/50 text-left text-xs uppercase tracking-wide text-forest-700">
                <th className="px-5 py-3.5 font-semibold">ব্যাচ</th>
                <th className="px-5 py-3.5 font-semibold">মোট সদস্য</th>
                <th className="px-5 py-3.5 font-semibold">রেজিস্ট্রেশন</th>
                <th className="px-5 py-3.5 font-semibold">উপস্থিতি</th>
                <th className="px-5 py-3.5 font-semibold">অগ্রগতি</th>
              </tr>
            </thead>
            <tbody>
              {batches.map((b) => (
                <tr key={b.year} className="border-b border-hairline/60 transition-colors last:border-0 hover:bg-forest-50/30">
                  <td className="px-5 py-3.5 font-semibold text-forest-700">{toBn(b.year)}</td>
                  <td className="px-5 py-3.5 text-ink-soft">{toBn(b.totalMembers)}</td>
                  <td className="px-5 py-3.5 text-ink-soft">{toBn(b.registeredMembers)}</td>
                  <td className="px-5 py-3.5 text-ink-soft">{toBn(b.attendance)}</td>
                  <td className="px-5 py-3.5 w-48"><ProgressBar value={b.progress} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Reveal>

      <div className="mt-8 text-center">
        <Link href="/batches" className="btn btn-md btn-ghost">সম্পূর্ণ ব্যাচ ডিরেক্টরি →</Link>
      </div>
    </Section>
  );
}
