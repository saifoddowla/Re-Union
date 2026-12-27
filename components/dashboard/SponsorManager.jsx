'use client';

import { useState } from 'react';
import { Panel } from './Bits';
import { Badge, Spinner, EmptyState } from '../ui/Bits';
import useFetch from '@/lib/useFetch';
import api from '@/lib/api';
import { bnTaka } from '@/lib/format';
import { TIER_LABELS } from '@/lib/site';

const TIERS = ['platinum', 'gold', 'silver', 'community'];

export default function SponsorManager() {
  const { data, loading, refetch } = useFetch('/sponsors');
  const [form, setForm] = useState({ name: '', tier: 'gold', description: '', website: '', amount: '' });

  const add = async (e) => {
    e.preventDefault();
    await api.post('/sponsors', { ...form, amount: Number(form.amount) || 0 });
    setForm({ name: '', tier: 'gold', description: '', website: '', amount: '' });
    refetch();
  };
  const remove = async (id) => { await api.delete(`/sponsors/${id}`); refetch(); };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel title="স্পন্সর যোগ করুন">
        <form onSubmit={add} className="space-y-4">
          <div><label className="field-label">প্রতিষ্ঠানের নাম *</label><input className="field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="field-label">ধরন</label>
              <select className="field" value={form.tier} onChange={(e) => setForm({ ...form, tier: e.target.value })}>
                {TIERS.map((t) => <option key={t} value={t}>{TIER_LABELS[t]}</option>)}
              </select>
            </div>
            <div><label className="field-label">অবদান (৳)</label><input className="field" type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} /></div>
          </div>
          <div><label className="field-label">বিবরণ</label><input className="field" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div><label className="field-label">ওয়েবসাইট</label><input className="field" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} placeholder="https://" /></div>
          <button className="btn btn-md btn-primary w-full">যোগ করুন</button>
        </form>
      </Panel>

      <Panel title="স্পন্সর তালিকা">
        {loading ? <Spinner /> : !data?.length ? <EmptyState title="কোনো স্পন্সর নেই" /> : (
          <ul className="space-y-3">
            {data.map((s) => (
              <li key={s._id} className="flex items-center justify-between gap-3 rounded-2xl border border-hairline p-4">
                <div className="min-w-0">
                  <div className="mb-1 flex items-center gap-2"><Badge tone="gold">{TIER_LABELS[s.tier]}</Badge>{s.amount > 0 && <span className="text-xs font-semibold text-forest-600">{bnTaka(s.amount)}</span>}</div>
                  <p className="truncate font-medium text-ink">{s.name}</p>
                </div>
                <button onClick={() => remove(s._id)} className="shrink-0 rounded-lg bg-red-50 px-2.5 py-1.5 text-xs text-red-600 hover:bg-red-100">মুছুন</button>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
