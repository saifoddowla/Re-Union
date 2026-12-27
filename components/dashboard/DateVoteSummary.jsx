'use client';

import { Panel } from './Bits';
import { Spinner, EmptyState, Badge } from '../ui/Bits';
import useFetch from '@/lib/useFetch';
import { toBn, bnDate } from '@/lib/format';

// Organizer view: live tally of event-date votes + members' own date proposals.
// Admin sets the candidate dates in সাইট সেটিংস → "অনুষ্ঠানের তারিখ ভোটিং".
export default function DateVoteSummary() {
  const { data, loading, refetch } = useFetch('/event-vote/summary');
  const d = data || { options: [], totalVotes: 0, suggestions: [] };
  const maxCount = Math.max(1, ...d.options.map((o) => o.count));

  return (
    <div className="space-y-5">
      <Panel
        title={`তারিখ ভোটিং ফলাফল (মোট ${toBn(d.totalVotes)} ভোট)`}
        action={<button onClick={refetch} className="btn btn-md btn-ghost text-xs">↻ রিফ্রেশ</button>}
      >
        {loading ? (
          <div className="grid place-items-center py-12"><Spinner /></div>
        ) : !d.options.length ? (
          <EmptyState icon="🗓️" title="তারিখ নির্ধারণ করা হয়নি" subtitle="সাইট সেটিংস → 'অনুষ্ঠানের তারিখ ভোটিং অপশন'-এ সর্বোচ্চ ৩টি তারিখ দিন — সদস্যরা সেগুলোতে ভোট দিতে পারবেন।" />
        ) : (
          <div className="space-y-4">
            {d.options.map((o) => (
              <div key={o.date}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="font-medium text-ink">📅 {bnDate(o.date)}</span>
                  <span className="font-semibold text-forest-700">{toBn(o.count)} ভোট</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-forest-50">
                  <div className="h-full rounded-full bg-forest-500 transition-all duration-700 ease-expo" style={{ width: `${(o.count / maxCount) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>

      <Panel title={`সদস্যদের নিজস্ব প্রস্তাবিত তারিখ (${toBn(d.suggestions.length)})`}>
        {!d.suggestions.length ? (
          <p className="py-6 text-center text-sm text-ink-muted">এখনো কেউ নিজের তারিখ প্রস্তাব করেননি।</p>
        ) : (
          <ul className="space-y-2">
            {d.suggestions.map((s, i) => (
              <li key={i} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-hairline px-4 py-3">
                <div className="min-w-0">
                  <span className="font-medium text-ink">{s.name || 'নিবন্ধিত ব্যক্তি'}</span>
                  {s.mobile ? <span className="ml-2 font-mono text-xs text-ink-muted">{toBn(s.mobile)}</span> : null}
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
