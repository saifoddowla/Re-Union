'use client';

import { useState } from 'react';
import { Panel } from './Bits';
import { StatusBadge, Spinner, EmptyState, Alert } from '../ui/Bits';
import useFetch from '@/lib/useFetch';
import api, { apiError } from '@/lib/api';
import { toBn, bnDate } from '@/lib/format';
import { PAYMENT_LABELS } from '@/lib/site';

const FILTERS = [
  { key: 'pending', label: 'অপেক্ষমাণ' },
  { key: 'approved', label: 'অনুমোদিত' },
  { key: 'rejected', label: 'বাতিল' },
  { key: '', label: 'সব' },
];

export default function RegistrationsManager() {
  const [status, setStatus] = useState('pending');
  const [q, setQ] = useState('');
  const { data, loading, refetch } = useFetch('/registrations', {
    params: { status: status || undefined, q: q || undefined },
    deps: [status, q],
  });
  const [busy, setBusy] = useState(null);
  const [msg, setMsg] = useState('');
  const items = data || [];

  const act = async (id, action) => {
    setBusy(id);
    setMsg('');
    try {
      const { data: res } = await api.patch(`/registrations/${id}/${action}`);
      setMsg(res.message);
      refetch();
    } catch (err) {
      setMsg(apiError(err));
    } finally {
      setBusy(null);
    }
  };

  return (
    <Panel
      title="রেজিস্ট্রেশন ব্যবস্থাপনা"
      action={
        <input className="field max-w-[200px] py-2 text-sm" placeholder="নাম / মোবাইল খুঁজুন" value={q} onChange={(e) => setQ(e.target.value)} />
      }
    >
      <div className="mb-5 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button key={f.key} onClick={() => setStatus(f.key)} className={`btn btn-md ${status === f.key ? 'btn-primary' : 'btn-ghost'}`}>{f.label}</button>
        ))}
      </div>

      {msg && <div className="mb-4"><Alert tone="forest">{msg}</Alert></div>}

      {loading ? (
        <div className="py-16 text-center"><Spinner /></div>
      ) : !items.length ? (
        <EmptyState icon="📋" title="কোনো রেজিস্ট্রেশন নেই" />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-hairline text-left text-xs uppercase tracking-wide text-ink-muted">
                <th className="py-3 pr-3 font-semibold">নাম</th>
                <th className="px-3 py-3 font-semibold">ব্যাচ</th>
                <th className="px-3 py-3 font-semibold">পেমেন্ট</th>
                <th className="px-3 py-3 font-semibold">স্ট্যাটাস</th>
                <th className="px-3 py-3 font-semibold">তারিখ</th>
                <th className="py-3 pl-3 text-right font-semibold">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody>
              {items.map((r) => (
                <tr key={r._id} className="border-b border-hairline/60 last:border-0">
                  <td className="py-3.5 pr-3">
                    <div className="font-medium text-ink">{r.name}</div>
                    <div className="text-xs text-ink-muted">{toBn(r.mobile)}</div>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {r.eventDatePreference && <span className="rounded-full bg-gold-50 px-2 py-0.5 text-[11px] text-gold-700">📅 {r.eventDatePreference}</span>}
                      {r.totalPeople > 1 && <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[11px] text-sky-700">👨‍👩‍👧 {toBn(r.totalPeople)} জন</span>}
                      {r.tshirtSize && <span className="rounded-full bg-forest-50 px-2 py-0.5 text-[11px] text-forest-700">👕 {r.tshirtSize}</span>}
                      {r.donation > 0 && <span className="rounded-full bg-red-50 px-2 py-0.5 text-[11px] text-red-600">🎁 ৳{toBn(r.donation)}</span>}
                    </div>
                  </td>
                  <td className="px-3 py-3.5 text-ink-soft">{toBn(r.batch)}</td>
                  <td className="px-3 py-3.5">
                    <div className="text-ink-soft">{PAYMENT_LABELS[r.payment?.method] || r.payment?.method}</div>
                    <div className="text-xs font-semibold text-forest-700">৳{toBn(r.payment?.amount || r.fee || 0)}</div>
                    {r.payment?.transactionId && <div className="font-mono text-xs text-ink-muted">{r.payment.transactionId}</div>}
                  </td>
                  <td className="px-3 py-3.5"><StatusBadge status={r.status} /></td>
                  <td className="px-3 py-3.5 text-xs text-ink-muted">{bnDate(r.createdAt)}</td>
                  <td className="py-3.5 pl-3 text-right">
                    {r.status === 'pending' ? (
                      <div className="flex justify-end gap-2">
                        <button disabled={busy === r._id} onClick={() => act(r._id, 'approve')} className="btn bg-forest-600 px-3 py-1.5 text-xs text-white hover:bg-forest-700">
                          {busy === r._id ? <Spinner className="h-4 w-4 border-white/40 border-t-white" /> : 'অনুমোদন'}
                        </button>
                        <button disabled={busy === r._id} onClick={() => act(r._id, 'reject')} className="btn bg-red-50 px-3 py-1.5 text-xs text-red-600 hover:bg-red-100">বাতিল</button>
                      </div>
                    ) : <span className="text-xs text-ink-faint">{r.memberId || '—'}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}
