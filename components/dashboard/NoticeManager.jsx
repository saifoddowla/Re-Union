'use client';

import { useState } from 'react';
import { Panel } from './Bits';
import { Badge, Spinner, EmptyState, Alert } from '../ui/Bits';
import useFetch from '@/lib/useFetch';
import api, { apiError } from '@/lib/api';
import { bnDate } from '@/lib/format';

const CATS = [
  { key: 'general', label: 'সাধারণ' },
  { key: 'emergency', label: 'জরুরি' },
  { key: 'meeting', label: 'মিটিং' },
  { key: 'update', label: 'আপডেট' },
];

export default function NoticeManager() {
  const { data, loading, refetch } = useFetch('/notices');
  const [form, setForm] = useState({ title: '', body: '', category: 'general', audience: 'public', authorName: '' });
  const [state, setState] = useState({ saving: false, msg: '', error: '' });
  const notices = data || [];

  const submit = async (e) => {
    e.preventDefault();
    setState({ saving: true, msg: '', error: '' });
    try {
      await api.post('/notices', form);
      setState({ saving: false, msg: 'নোটিশ প্রকাশিত হয়েছে', error: '' });
      setForm({ title: '', body: '', category: 'general', audience: 'public', authorName: '' });
      refetch();
    } catch (err) {
      setState({ saving: false, msg: '', error: apiError(err) });
    }
  };

  const remove = async (id) => {
    await api.delete(`/notices/${id}`);
    refetch();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel title="নতুন নোটিশ তৈরি করুন">
        <form onSubmit={submit} className="space-y-4">
          {state.msg && <Alert tone="forest">{state.msg}</Alert>}
          {state.error && <Alert tone="red">{state.error}</Alert>}
          <div><label className="field-label">শিরোনাম *</label><input className="field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></div>
          <div><label className="field-label">বিবরণ *</label><textarea className="field min-h-[110px]" value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} required /></div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="field-label">ধরন</label>
              <select className="field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATS.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
              </select>
            </div>
            <div>
              <label className="field-label">দর্শক</label>
              <select className="field" value={form.audience} onChange={(e) => setForm({ ...form, audience: e.target.value })}>
                <option value="public">সর্বসাধারণ</option>
                <option value="member">শুধু সদস্য</option>
              </select>
            </div>
          </div>
          <div><label className="field-label">প্রকাশক</label><input className="field" value={form.authorName} onChange={(e) => setForm({ ...form, authorName: e.target.value })} placeholder="যেমন: সাধারণ সম্পাদক" /></div>
          <button className="btn btn-md btn-primary w-full" disabled={state.saving}>{state.saving ? <Spinner className="border-white/40 border-t-white" /> : 'প্রকাশ করুন'}</button>
        </form>
      </Panel>

      <Panel title="প্রকাশিত নোটিশসমূহ">
        {loading ? <Spinner /> : !notices.length ? <EmptyState title="কোনো নোটিশ নেই" /> : (
          <ul className="space-y-3">
            {notices.map((n) => (
              <li key={n._id} className="flex items-start justify-between gap-3 rounded-2xl border border-hairline p-4">
                <div className="min-w-0">
                  <div className="mb-1 flex items-center gap-2">
                    <Badge tone="forest">{CATS.find((c) => c.key === n.category)?.label}</Badge>
                    <span className="text-xs text-ink-faint">{bnDate(n.publishedAt)}</span>
                  </div>
                  <p className="truncate font-medium text-ink">{n.title}</p>
                </div>
                <button onClick={() => remove(n._id)} className="shrink-0 rounded-lg bg-red-50 px-2.5 py-1.5 text-xs text-red-600 hover:bg-red-100">মুছুন</button>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
