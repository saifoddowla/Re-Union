'use client';

import { Panel, StatTile } from './Bits';
import { Spinner, EmptyState, Badge } from '../ui/Bits';
import useFetch from '@/lib/useFetch';
import { toBn, bnDate } from '@/lib/format';

// Organizer view (admin + moderator): live open-vote results.
//   • per-date tally chart,
//   • batch-wise participation,
//   • the FULL voter roll — নাম / ফোন / ব্যাচ / পছন্দ / সময় — saved from every vote,
//   • members' own date proposals.
// Admin sets the candidate dates in সাইট সেটিংস → "অনুষ্ঠানের তারিখ ভোটিং".
export default function DateVoteSummary() {
  const { data, loading, refetch } = useFetch('/event-vote/summary');
  const d = data || { options: [], totalVotes: 0, byBatch: [], voters: [], suggestions: [] };
  const maxCount = Math.max(1, ...d.options.map((o) => o.count));
  const maxBatch = Math.max(1, ...(d.byBatch || []).map((b) => b.count));
  const leader = [...d.options].sort((a, b) => b.count - a.count)[0];

  return (
    <div className="space-y-5">
      {/* Snapshot */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatTile icon="🗳️" label="মোট ভোট" value={toBn(d.totalVotes)} tone="forest" />
        <StatTile icon="📅" label="তারিখ অপশন" value={toBn(d.options.length)} tone="blue" />
        <StatTile icon="🎓" label="অংশগ্রহণকারী ব্যাচ" value={toBn((d.byBatch || []).length)} tone="gold" />
      </div>

      {/* Per-date tally */}
      <Panel
        title="তারিখ ভোটিং ফলাফল"
        action={<button onClick={refetch} className="btn btn-md btn-ghost text-xs">↻ রিফ্রেশ</button>}
      >
        {loading ? (
          <div className="grid place-items-center py-12"><Spinner /></div>
        ) : !d.options.length ? (
          <EmptyState icon="🗓️" title="তারিখ নির্ধারণ করা হয়নি" subtitle="সাইট সেটিংস → 'অনুষ্ঠানের তারিখ ভোটিং অপশন'-এ সর্বোচ্চ ৩টি তারিখ দিন — যে কেউ সেগুলোতে ভোট দিতে পারবেন।" />
        ) : (
          <div className="space-y-4">
            {d.options.map((o) => {
              const pct = d.totalVotes ? Math.round((o.count / d.totalVotes) * 100) : 0;
              const isLeader = leader && o.date === leader.date && o.count > 0;
              return (
                <div key={o.date}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="font-medium text-ink">
                      📅 {bnDate(o.date)} {isLeader && <span className="ml-1 rounded-full bg-forest-100 px-2 py-0.5 text-[11px] font-semibold text-forest-700">এগিয়ে</span>}
                    </span>
                    <span className="font-semibold text-forest-700">{toBn(o.count)} ভোট · {toBn(pct)}%</span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-forest-50">
                    <div className={`h-full rounded-full transition-all duration-700 ease-expo ${isLeader ? 'bg-gold-500' : 'bg-forest-500'}`} style={{ width: `${(o.count / maxCount) * 100}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Panel>

      {/* Batch-wise participation */}
      {(d.byBatch || []).length > 0 && (
        <Panel title="ব্যাচ অনুযায়ী ভোট">
          <div className="space-y-3">
            {d.byBatch.map((b) => (
              <div key={b.batch}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="font-medium text-ink">🎓 ব্যাচ {toBn(b.batch)}</span>
                  <span className="font-semibold text-forest-700">{toBn(b.count)} ভোট</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-forest-50">
                  <div className="h-full rounded-full bg-forest-400 transition-all duration-700 ease-expo" style={{ width: `${(b.count / maxBatch) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Panel>
      )}

      {/* Full voter roll — name / phone / batch / choice / time */}
      <Panel title={`ভোটদাতাদের তালিকা (${toBn((d.voters || []).length)})`}>
        {d.rollCapped && (
          <p className="mb-3 rounded-2xl border border-gold-200 bg-gold-50/60 px-4 py-2.5 text-xs text-ink-soft">
            ⚠️ মোট {toBn(d.totalVotes)} ভোটের মধ্যে সাম্প্রতিক {toBn(d.rollShown)} জন এখানে দেখানো হয়েছে (উপরের চার্ট ও সংখ্যা সম্পূর্ণ)। পূর্ণ তালিকা রিপোর্ট হিসেবে প্রয়োজন হলে জানাবেন।
          </p>
        )}
        {!(d.voters || []).length ? (
          <p className="py-6 text-center text-sm text-ink-muted">এখনো কেউ ভোট দেননি।</p>
        ) : (
          <div className="-mx-2 overflow-x-auto px-2">
            <table className="w-full min-w-[560px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-hairline text-left text-xs uppercase tracking-wide text-ink-faint">
                  <th className="px-3 py-2 font-semibold">#</th>
                  <th className="px-3 py-2 font-semibold">নাম</th>
                  <th className="px-3 py-2 font-semibold">মোবাইল</th>
                  <th className="px-3 py-2 font-semibold">ব্যাচ</th>
                  <th className="px-3 py-2 font-semibold">ভোট / পছন্দ</th>
                  <th className="px-3 py-2 font-semibold">সময়</th>
                </tr>
              </thead>
              <tbody>
                {d.voters.map((v, i) => (
                  <tr key={`${v.mobile}-${i}`} className="border-b border-hairline/70 last:border-0 hover:bg-canvas/60">
                    <td className="px-3 py-2.5 text-ink-faint">{toBn(i + 1)}</td>
                    <td className="px-3 py-2.5 font-medium text-ink">{v.name || 'অজ্ঞাত'}</td>
                    <td className="px-3 py-2.5 font-mono text-xs text-ink-soft">{v.mobile}</td>
                    <td className="px-3 py-2.5 text-ink-soft">{v.batch ? toBn(v.batch) : '—'}</td>
                    <td className="px-3 py-2.5">
                      {v.suggestedDate ? (
                        <Badge tone="gold">🗓️ {bnDate(v.suggestedDate)} (প্রস্তাব)</Badge>
                      ) : (
                        <Badge tone="forest">📅 {bnDate(v.choice)}</Badge>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-xs text-ink-faint">{bnDate(v.at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      {/* Members' own proposed dates (subset of the roll, called out) */}
      <Panel title={`নিজস্ব প্রস্তাবিত তারিখ (${toBn((d.suggestions || []).length)})`}>
        {!(d.suggestions || []).length ? (
          <p className="py-6 text-center text-sm text-ink-muted">এখনো কেউ নিজের তারিখ প্রস্তাব করেননি।</p>
        ) : (
          <ul className="space-y-2">
            {d.suggestions.map((s, i) => (
              <li key={i} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-hairline px-4 py-3">
                <div className="min-w-0">
                  <span className="font-medium text-ink">{s.name || 'নিবন্ধিত ব্যক্তি'}</span>
                  {s.mobile ? <span className="ml-2 font-mono text-xs text-ink-muted">{s.mobile}</span> : null}
                  {s.batch ? <span className="ml-2 text-xs text-ink-faint">· ব্যাচ {toBn(s.batch)}</span> : null}
                </div>
                <div className="flex items-center gap-3">
                  <Badge tone="gold">📅 {bnDate(s.suggestedDate)}</Badge>
                  <span className="text-xs text-ink-faint">{bnDate(s.at)}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
