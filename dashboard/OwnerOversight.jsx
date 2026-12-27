'use client';

import { Panel, StatTile } from './Bits';
import { Spinner, EmptyState, Badge } from '../ui/Bits';
import useFetch from '@/lib/useFetch';
import { toBn, bnDate } from '@/lib/format';
import { ROLE_LABELS } from '@/lib/site';

// OWNER-ONLY oversight board. The hidden super-admin silently watches every admin
// & moderator here — who they are, their status, and when they last logged in.
// The backing route (/admin/oversight) is 404 for anyone who is not the owner, and
// this whole tab is only rendered for the owner, so no other admin ever sees it.
export default function OwnerOversight() {
  const { data, loading, refetch } = useFetch('/admin/oversight');
  const d = data || { staff: [], counts: {}, me: {} };
  const c = d.counts || {};

  return (
    <div className="space-y-5">
      <div className="rounded-3xl border border-forest-200 bg-forest-50/60 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="eyebrow">গোপন নিয়ন্ত্রণ</p>
            <h2 className="mt-1 font-display text-xl font-bold text-forest-800">মালিক নজরদারি বোর্ড</h2>
            <p className="mt-1 text-sm text-ink-muted">
              শুধু আপনিই এই বোর্ড দেখতে পান। এখান থেকে সব প্রশাসক ও মডারেটরের উপর নীরবে নজর রাখুন।
            </p>
          </div>
          <button onClick={refetch} className="btn btn-md btn-ghost text-xs">↻ রিফ্রেশ</button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile icon="👑" label="প্রশাসক" value={toBn(c.admins || 0)} tone="forest" />
        <StatTile icon="🛡️" label="মডারেটর" value={toBn(c.moderators || 0)} tone="blue" />
        <StatTile icon="👥" label="সদস্য" value={toBn(c.members || 0)} tone="gold" />
        <StatTile icon="🚫" label="ব্লককৃত" value={toBn(c.blocked || 0)} tone="red" />
      </div>

      <Panel title={`প্রশাসক ও মডারেটর (${toBn((d.staff || []).length)})`}>
        {loading ? (
          <div className="grid place-items-center py-12"><Spinner /></div>
        ) : !(d.staff || []).length ? (
          <EmptyState icon="🧭" title="এখনো কোনো প্রশাসক বা মডারেটর নেই" />
        ) : (
          <div className="-mx-2 overflow-x-auto px-2">
            <table className="w-full min-w-[640px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-hairline text-left text-xs uppercase tracking-wide text-ink-faint">
                  <th className="px-3 py-2 font-semibold">নাম</th>
                  <th className="px-3 py-2 font-semibold">মোবাইল</th>
                  <th className="px-3 py-2 font-semibold">ইমেইল</th>
                  <th className="px-3 py-2 font-semibold">ভূমিকা</th>
                  <th className="px-3 py-2 font-semibold">স্ট্যাটাস</th>
                  <th className="px-3 py-2 font-semibold">সর্বশেষ লগইন</th>
                </tr>
              </thead>
              <tbody>
                {d.staff.map((u) => (
                  <tr key={u._id} className="border-b border-hairline/70 last:border-0 hover:bg-canvas/60">
                    <td className="px-3 py-2.5 font-medium text-ink">{u.name}</td>
                    <td className="px-3 py-2.5 font-mono text-xs text-ink-soft">{u.mobile}</td>
                    <td className="px-3 py-2.5 text-xs text-ink-soft">{u.email || '—'}</td>
                    <td className="px-3 py-2.5">
                      <Badge tone={u.role === 'admin' ? 'forest' : 'blue'}>{ROLE_LABELS[u.role] || u.role}</Badge>
                    </td>
                    <td className="px-3 py-2.5">
                      <Badge tone={u.status === 'blocked' ? 'red' : 'forest'}>{u.status === 'blocked' ? 'ব্লককৃত' : 'সক্রিয়'}</Badge>
                    </td>
                    <td className="px-3 py-2.5 text-xs text-ink-faint">{u.lastLoginAt ? bnDate(u.lastLoginAt) : 'কখনো নয়'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <p className="text-center text-xs text-ink-faint">
        আপনি লগইন করেছেন গোপন মালিক অ্যাকাউন্ট হিসেবে
        {d.me?.email ? ` — ${d.me.email}` : ''}। এই অ্যাকাউন্টটি অন্য কোনো প্রশাসক প্যানেলে দেখতে বা পরিবর্তন করতে পারবে না।
      </p>
    </div>
  );
}
