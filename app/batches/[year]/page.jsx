'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import SiteShell from '@/components/SiteShell';
import PageHero from '@/components/ui/PageHero';
import Section from '@/components/ui/Section';
import Reveal from '@/components/ui/Reveal';
import { ProgressBar, Spinner, EmptyState, StatusBadge } from '@/components/ui/Bits';
import useFetch from '@/lib/useFetch';
import { toBn } from '@/lib/format';

export default function BatchDetailPage() {
  const { year } = useParams();
  const { data, loading } = useFetch(`/batches/${year}`);
  const batch = data?.batch;
  const members = data?.members || [];

  return (
    <SiteShell>
      <PageHero eyebrow="ব্যাচ ডিরেক্টরি" title={`ব্যাচ ${toBn(year)}`} subtitle={batch?.representative?.name ? `ব্যাচ প্রতিনিধি: ${batch.representative.name}` : ''} />
      <Section>
        <Link href="/batches" className="mb-6 inline-block text-sm font-medium text-forest-600 hover:text-forest-700">← সব ব্যাচ</Link>

        {loading ? (
          <div className="py-20 text-center"><Spinner /></div>
        ) : !batch ? (
          <EmptyState title="ব্যাচ পাওয়া যায়নি" />
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-4">
              {[
                { n: batch.totalMembers, l: 'মোট সদস্য' },
                { n: batch.registeredMembers, l: 'রেজিস্ট্রেশন' },
                { n: batch.attendance, l: 'প্রত্যাশিত উপস্থিতি' },
                { n: `${batch.progress}%`, l: 'অগ্রগতি' },
              ].map((s) => (
                <div key={s.l} className="card p-6 text-center">
                  <div className="font-display text-3xl font-bold text-forest-600">{typeof s.n === 'number' ? toBn(s.n) : s.n}</div>
                  <div className="mt-1 text-sm text-ink-muted">{s.l}</div>
                </div>
              ))}
            </div>
            <div className="card mt-5 p-6"><ProgressBar value={batch.progress} /></div>

            <h2 className="mb-5 mt-12 font-display text-2xl font-semibold">রেজিস্টার্ড সদস্যবৃন্দ ({toBn(members.length)})</h2>
            {members.length ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {members.map((m, i) => (
                  <Reveal key={m._id} delay={(i % 6) * 50} className="card flex items-center gap-4 p-4">
                    <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-full bg-forest-50 text-xl">
                      {m.photo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={m.photo} alt={m.name} className="h-full w-full object-cover" />
                      ) : '👤'}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-semibold text-ink">{m.name}</h3>
                      <p className="truncate text-xs text-ink-muted">{m.profession || m.memberId}</p>
                    </div>
                    {m.paymentStatus === 'verified' && <StatusBadge status="verified" />}
                  </Reveal>
                ))}
              </div>
            ) : <EmptyState icon="👥" title="এই ব্যাচে এখনো কোনো অনুমোদিত সদস্য নেই" />}
          </>
        )}
      </Section>
    </SiteShell>
  );
}
