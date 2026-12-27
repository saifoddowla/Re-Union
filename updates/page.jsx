'use client';

import { useState } from 'react';
import SiteShell from '@/components/SiteShell';
import PageHero from '@/components/ui/PageHero';
import Section from '@/components/ui/Section';
import Reveal from '@/components/ui/Reveal';
import { NoticeCard } from '@/components/ui/Cards';
import { EmptyState, Spinner } from '@/components/ui/Bits';
import useFetch from '@/lib/useFetch';

const CATS = [
  { key: '', label: 'সব' },
  { key: 'emergency', label: 'জরুরি' },
  { key: 'meeting', label: 'মিটিং' },
  { key: 'update', label: 'আপডেট' },
  { key: 'general', label: 'সাধারণ' },
];

export default function UpdatesPage() {
  const [cat, setCat] = useState('');
  const { data, loading } = useFetch('/notices', { params: cat ? { category: cat } : {}, deps: [cat] });
  const notices = data || [];

  return (
    <SiteShell>
      <PageHero eyebrow="আপডেট" title="নোটিশ বোর্ড ও ঘোষণা" subtitle="সর্বশেষ বিজ্ঞপ্তি, সভার আপডেট ও জরুরি ঘোষণা এক জায়গায়।" />
      <Section>
        <div className="mb-8 flex flex-wrap justify-center gap-2">
          {CATS.map((c) => (
            <button key={c.key} onClick={() => setCat(c.key)} className={`btn btn-md ${cat === c.key ? 'btn-primary' : 'btn-ghost'}`}>{c.label}</button>
          ))}
        </div>
        {loading ? (
          <div className="py-20 text-center"><Spinner /></div>
        ) : !notices.length ? (
          <EmptyState icon="📢" title="এই বিভাগে কোনো নোটিশ নেই" />
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {notices.map((n, i) => <Reveal key={n._id} delay={(i % 3) * 80}><NoticeCard notice={n} /></Reveal>)}
          </div>
        )}
      </Section>
    </SiteShell>
  );
}
