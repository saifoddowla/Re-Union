'use client';

import { useState } from 'react';
import Link from 'next/link';
import SiteShell from '@/components/SiteShell';
import PageHero from '@/components/ui/PageHero';
import Section from '@/components/ui/Section';
import Reveal from '@/components/ui/Reveal';
import { ProgressBar, Spinner, EmptyState } from '@/components/ui/Bits';
import useFetch from '@/lib/useFetch';
import api from '@/lib/api';
import { toBn } from '@/lib/format';

export default function BatchesPage() {
  const { data, loading } = useFetch('/batches');
  const batches = data || [];
  const [q, setQ] = useState('');
  const [results, setResults] = useState(null);
  const [searching, setSearching] = useState(false);

  const search = async (e) => {
    e.preventDefault();
    if (!q.trim()) { setResults(null); return; }
    setSearching(true);
    try {
      const { data: res } = await api.get('/batches/search', { params: { q } });
      setResults(res.data);
    } finally {
      setSearching(false);
    }
  };

  return (
    <SiteShell>
      <PageHero eyebrow="ব্যাচ ডিরেক্টরি" title="ব্যাচভিত্তিক তালিকা" subtitle="প্রতিটি ব্যাচের অংশগ্রহণ ও সদস্য তালিকা — নাম, মোবাইল বা সাল দিয়ে খুঁজুন।">
        <form onSubmit={search} className="mx-auto flex max-w-md gap-2">
          <input className="field bg-white/95" value={q} onChange={(e) => setQ(e.target.value)} placeholder="নাম / মোবাইল / ব্যাচ সাল…" />
          <button className="btn btn-md btn-gold shrink-0">{searching ? <Spinner /> : 'খুঁজুন'}</button>
        </form>
      </PageHero>

      <Section>
        {results !== null ? (
          <>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold">অনুসন্ধান ফলাফল ({toBn(results.length)})</h2>
              <button onClick={() => { setResults(null); setQ(''); }} className="text-sm font-medium text-forest-600 hover:text-forest-700">← সব ব্যাচ</button>
            </div>
            {results.length ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {results.map((m) => (
                  <div key={m._id} className="card flex items-center gap-4 p-4">
                    <div className="grid h-12 w-12 place-items-center rounded-full bg-forest-50 text-xl">👤</div>
                    <div className="min-w-0">
                      <h3 className="truncate font-semibold text-ink">{m.name}</h3>
                      <p className="text-xs text-ink-muted">ব্যাচ {toBn(m.batch)} · {m.memberId}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : <EmptyState icon="🔍" title="কোনো সদস্য পাওয়া যায়নি" />}
          </>
        ) : loading ? (
          <div className="py-20 text-center"><Spinner /></div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {batches.map((b, i) => (
              <Reveal key={b._id} delay={(i % 3) * 80}>
                <Link href={`/batches/${b.year}`} className="card card-hover group block p-6">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-3xl font-bold text-forest-700">{toBn(b.year)}</span>
                    <span className="chip bg-forest-50 text-forest-700">ব্যাচ</span>
                  </div>
                  {b.representative?.name && (
                    <p className="mt-3 text-sm text-ink-muted">প্রতিনিধি: <span className="font-medium text-ink-soft">{b.representative.name}</span></p>
                  )}
                  <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                    <Stat n={b.totalMembers} l="সদস্য" />
                    <Stat n={b.registeredMembers} l="রেজি." />
                    <Stat n={b.attendance} l="উপস্থিতি" />
                  </div>
                  <div className="mt-4"><ProgressBar value={b.progress} /></div>
                  <p className="mt-3 text-sm font-medium text-forest-600 opacity-0 transition-opacity group-hover:opacity-100">বিস্তারিত দেখুন →</p>
                </Link>
              </Reveal>
            ))}
          </div>
        )}
      </Section>
    </SiteShell>
  );
}

function Stat({ n, l }) {
  return (
    <div className="rounded-xl bg-canvas/70 py-2">
      <div className="font-display text-lg font-bold text-ink">{toBn(n)}</div>
      <div className="text-[11px] text-ink-muted">{l}</div>
    </div>
  );
}
