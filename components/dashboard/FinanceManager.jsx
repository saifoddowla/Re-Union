'use client';

import { useState } from 'react';
import { Panel } from './Bits';
import { Spinner, EmptyState } from '../ui/Bits';
import { IncomeHBar } from '../charts/Charts';
import useFetch from '@/lib/useFetch';
import api from '@/lib/api';
import { bnTaka } from '@/lib/format';

const EXP_CATS = [
  { key: 'venue', label: 'ভেন্যু' }, { key: 'food', label: 'খাবার' },
  { key: 'decoration', label: 'সজ্জা' }, { key: 'printing', label: 'মুদ্রণ' }, { key: 'others', label: 'অন্যান্য' },
];

export default function FinanceManager() {
  const expenses = useFetch('/finance/expenses');
  const donations = useFetch('/finance/donations');
  const summary = useFetch('/stats/finance-summary');
  const incomeData = (summary.data?.incomeSources || []).map((s) => ({ name: s.label, value: s.value }));
  const [exp, setExp] = useState({ title: '', category: 'venue', amount: '', voucherNo: '' });
  const [don, setDon] = useState({ donorName: '', batch: '', amount: '', isPublic: true });

  const addExpense = async (e) => {
    e.preventDefault();
    await api.post('/finance/expenses', { ...exp, amount: Number(exp.amount) });
    setExp({ title: '', category: 'venue', amount: '', voucherNo: '' });
    expenses.refetch();
  };
  const delExpense = async (id) => { await api.delete(`/finance/expenses/${id}`); expenses.refetch(); };

  const addDonation = async (e) => {
    e.preventDefault();
    await api.post('/finance/donations', { ...don, amount: Number(don.amount), batch: don.batch ? Number(don.batch) : undefined });
    setDon({ donorName: '', batch: '', amount: '', isPublic: true });
    donations.refetch();
  };
  const delDonation = async (id) => { await api.delete(`/finance/donations/${id}`); donations.refetch(); };

  return (
    <div className="space-y-6">
      {/* Income breakdown — bar chart */}
      <Panel title={`আয়ের বিস্তারিত (${bnTaka(summary.data?.totalCollection || 0)})`}>
        {summary.loading ? <Spinner /> : incomeData.length ? <IncomeHBar data={incomeData} /> : <EmptyState title="কোনো আয়ের তথ্য নেই" />}
      </Panel>

      <div className="grid gap-6 xl:grid-cols-2">
      {/* Expenses */}
      <Panel title={`ব্যয় ব্যবস্থাপনা (${bnTaka(expenses.data?.reduce?.((s, e) => s + e.amount, 0) || 0)})`}>
        <form onSubmit={addExpense} className="mb-5 grid gap-3 sm:grid-cols-2">
          <input className="field" placeholder="শিরোনাম" value={exp.title} onChange={(e) => setExp({ ...exp, title: e.target.value })} required />
          <select className="field" value={exp.category} onChange={(e) => setExp({ ...exp, category: e.target.value })}>
            {EXP_CATS.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
          </select>
          <input className="field" type="number" placeholder="পরিমাণ" value={exp.amount} onChange={(e) => setExp({ ...exp, amount: e.target.value })} required />
          <input className="field" placeholder="ভাউচার নং" value={exp.voucherNo} onChange={(e) => setExp({ ...exp, voucherNo: e.target.value })} />
          <button className="btn btn-md btn-primary sm:col-span-2">ব্যয় যোগ করুন</button>
        </form>
        {expenses.loading ? <Spinner /> : !expenses.data?.length ? <EmptyState title="কোনো ব্যয় নেই" /> : (
          <ul className="divide-y divide-hairline">
            {expenses.data.map((e) => (
              <li key={e._id} className="flex items-center justify-between py-3 text-sm">
                <span className="text-ink-soft">{e.title}</span>
                <span className="flex items-center gap-3"><strong className="text-red-600">{bnTaka(e.amount)}</strong>
                  <button onClick={() => delExpense(e._id)} className="text-xs text-red-500 hover:underline">মুছুন</button></span>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      {/* Donations */}
      <Panel title="ডোনেশন ব্যবস্থাপনা">
        <form onSubmit={addDonation} className="mb-5 grid gap-3 sm:grid-cols-2">
          <input className="field" placeholder="দাতার নাম" value={don.donorName} onChange={(e) => setDon({ ...don, donorName: e.target.value })} required />
          <input className="field" type="number" placeholder="ব্যাচ (সাল)" value={don.batch} onChange={(e) => setDon({ ...don, batch: e.target.value })} />
          <input className="field" type="number" placeholder="পরিমাণ" value={don.amount} onChange={(e) => setDon({ ...don, amount: e.target.value })} required />
          <label className="flex items-center gap-2 px-1 text-sm text-ink-soft">
            <input type="checkbox" checked={don.isPublic} onChange={(e) => setDon({ ...don, isPublic: e.target.checked })} /> পাবলিক লিডারবোর্ডে দেখান
          </label>
          <button className="btn btn-md btn-primary sm:col-span-2">ডোনেশন যোগ করুন</button>
        </form>
        {donations.loading ? <Spinner /> : !donations.data?.length ? <EmptyState title="কোনো ডোনেশন নেই" /> : (
          <ul className="divide-y divide-hairline">
            {donations.data.map((d) => (
              <li key={d._id} className="flex items-center justify-between py-3 text-sm">
                <span className="text-ink-soft">{d.donorName}</span>
                <span className="flex items-center gap-3"><strong className="text-forest-600">{bnTaka(d.amount)}</strong>
                  <button onClick={() => delDonation(d._id)} className="text-xs text-red-500 hover:underline">মুছুন</button></span>
              </li>
            ))}
          </ul>
        )}
      </Panel>
      </div>
    </div>
  );
}
