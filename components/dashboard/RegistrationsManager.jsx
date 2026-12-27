'use client';

import { useState } from 'react';
import { Panel } from './Bits';
import { StatusBadge, Spinner, EmptyState, Alert, Pagination } from '../ui/Bits';
import useFetch from '@/lib/useFetch';
import api, { apiError } from '@/lib/api';
import { toBn, bnDate } from '@/lib/format';
import { PAYMENT_LABELS } from '@/lib/site';
import RegistrationDetail from '../registration/RegistrationDetail';

const FILTERS = [
  { key: 'pending', label: 'অপেক্ষমাণ' },
  { key: 'approved', label: 'অনুমোদিত' },
  { key: 'rejected', label: 'বাতিল' },
  { key: '', label: 'সব' },
];

const TSHIRT = ['', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL'];
const SIZES = ['S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL'];
const RELATIONS = ['স্ত্রী', 'স্বামী', 'সন্তান', 'পিতা-মাতা', 'ভাই-বোন', 'আত্মীয়', 'অন্যান্য'];
const PROFESSION_OPTIONS = ['শিক্ষার্থী', 'চাকরিজীবী', 'ব্যবসায়ী', 'প্রবাসী', 'অন্যান্য'];
const BASE_FEE = 1000;
const FAMILY_MEMBER_FEE = 500;
const FREE_AGE_MAX = 4; // ৪ বছর বয়স পর্যন্ত ফ্রি
const guestFee = (age) => {
  const n = parseInt(age, 10);
  return Number.isFinite(n) && n >= 0 && n <= FREE_AGE_MAX ? 0 : FAMILY_MEMBER_FEE;
};
const EMPTY = { name: '', mobile: '', batch: '', amount: '', paymentMethod: 'cash', donation: '', tshirtSize: '', profession: '', email: '' };

// Module-level so its identity is stable across renders (an inline-defined
// component would remount every keystroke and lose input focus).
const Field = ({ label, children }) => (
  <label className="block">
    <span className="mb-1 block text-xs font-medium text-ink-soft">{label}</span>
    {children}
  </label>
);

// Manual offline-registration entry — for people who filled a paper form and paid
// in person. Creates an approved+verified registration AND a member account in one
// step, so they can log in and vote. The backend records who added it.
function OfflineForm({ onDone, onClose }) {
  const [f, setF] = useState(EMPTY);
  const [guests, setGuests] = useState([]); // [{ name, age, relation, tshirtSize }]
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [ok, setOk] = useState(null);
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));
  const num = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value.replace(/[^0-9]/g, '') }));

  const addGuest = () => setGuests((g) => (g.length >= 50 ? g : [...g, { name: '', age: '', relation: '', tshirtSize: '' }]));
  const removeGuest = (i) => setGuests((g) => g.filter((_, idx) => idx !== i));
  const setGuest = (i, key, val) => setGuests((g) => g.map((row, idx) => (idx === i ? { ...row, [key]: val } : row)));

  // Live computed total (staff can still override via the amount field).
  const guestFeeTotal = guests.reduce((s, g) => s + guestFee(g.age), 0);
  const computedTotal = BASE_FEE + guestFeeTotal + (f.donation === '' ? 0 : Number(f.donation) || 0);

  const submit = async (e) => {
    e.preventDefault();
    setErr(''); setOk(null);
    if (!f.name.trim() || !/^01[3-9]\d{8}$/.test(f.mobile.trim()) || !f.batch) {
      setErr('নাম, সঠিক মোবাইল নম্বর ও ব্যাচ (সাল) আবশ্যক');
      return;
    }
    setBusy(true);
    try {
      const { data } = await api.post('/registrations/offline', {
        name: f.name.trim(),
        mobile: f.mobile.trim(),
        batch: Number(f.batch),
        amount: f.amount === '' ? undefined : Number(f.amount),
        paymentMethod: f.paymentMethod,
        guests: guests.map((g) => ({
          name: g.name.trim(),
          age: g.age === '' ? '' : Number(g.age),
          relation: g.relation,
          tshirtSize: g.tshirtSize,
        })),
        donation: f.donation === '' ? 0 : Number(f.donation),
        tshirtSize: f.tshirtSize,
        profession: f.profession.trim(),
        email: f.email.trim(),
      });
      setOk(data.data);
      setF(EMPTY);
      setGuests([]);
      onDone?.();
    } catch (e2) {
      setErr(apiError(e2));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="mb-6 rounded-2xl border border-forest-200 bg-forest-50/40 p-5">
      <h3 className="font-display text-base font-bold text-forest-700">🖊️ অফলাইন রেজিস্ট্রেশন যুক্ত করুন</h3>
      <p className="mt-1 text-xs text-ink-muted">
        যিনি কাগজে ফর্ম পূরণ করে সরাসরি টাকা জমা দিয়েছেন — তাকে এখানে যুক্ত করুন। সাথে সাথেই অনুমোদিত হবে ও অ্যাকাউন্ট তৈরি হবে (তিনি লগইন করে ভোট দিতে পারবেন)।
      </p>

      {err && <div className="mt-3"><Alert tone="red">{err}</Alert></div>}
      {ok && (
        <div className="mt-3">
          <Alert tone="forest">
            ✅ <strong>{ok.name}</strong> যুক্ত হয়েছেন — সদস্য আইডি <strong>{ok.memberId}</strong>, ডিফল্ট পাসওয়ার্ড <strong>{ok.defaultPassword}</strong> (মোবাইল নম্বর)। সদস্যকে জানিয়ে দিন — তিনি এটি দিয়ে লগইন করে ভোট দিতে পারবেন।
          </Alert>
        </div>
      )}

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Field label="নাম *"><input className="field" value={f.name} onChange={set('name')} placeholder="সদস্যের নাম" /></Field>
        <Field label="মোবাইল *"><input className="field" inputMode="numeric" maxLength={11} value={f.mobile} onChange={num('mobile')} placeholder="০১XXXXXXXXX" /></Field>
        <Field label="ব্যাচ (এসএসসি সাল) *"><input className="field" inputMode="numeric" maxLength={4} value={f.batch} onChange={num('batch')} placeholder="যেমন ২০০৫" /></Field>
        <Field label="জমা টাকা (৳)"><input className="field" inputMode="numeric" value={f.amount} onChange={num('amount')} placeholder="খালি রাখলে স্বয়ংক্রিয় হিসাব" /></Field>
        <Field label="পেমেন্ট মাধ্যম">
          <select className="field" value={f.paymentMethod} onChange={set('paymentMethod')}>
            {['cash', 'bkash', 'nagad', 'rocket'].map((m) => <option key={m} value={m}>{PAYMENT_LABELS[m]}</option>)}
          </select>
        </Field>
        <Field label="বিশেষ অনুদান (৳)"><input className="field" inputMode="numeric" value={f.donation} onChange={num('donation')} placeholder="০" /></Field>
        <Field label="টি-শার্ট সাইজ (নিজের)">
          <select className="field" value={f.tshirtSize} onChange={set('tshirtSize')}>
            <option value="">—</option>
            {TSHIRT.filter(Boolean).map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </Field>
        <Field label="পেশা">
          <select className="field" value={f.profession} onChange={set('profession')}>
            <option value="">—</option>
            {PROFESSION_OPTIONS.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </Field>
      </div>

      {/* Dynamic guest list — each accompanying attendee with own age + t-shirt */}
      <div className="mt-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-semibold text-forest-700">
            অতিরিক্ত অংশগ্রহণকারী <span className="font-normal text-ink-muted">(৪ বছর পর্যন্ত ফ্রি)</span>
          </span>
          <button type="button" onClick={addGuest} className="btn btn-ghost px-3 py-1.5 text-xs">➕ সদস্য যোগ করুন</button>
        </div>
        {guests.length > 0 && (
          <div className="space-y-2">
            {guests.map((g, i) => {
              const fee = guestFee(g.age);
              return (
                <div key={i} className="flex flex-wrap items-center gap-2 rounded-lg border border-hairline bg-white/70 p-2">
                  <span className="w-5 text-center text-sm font-semibold text-ink-muted">{toBn(i + 1)}</span>
                  <input className="field flex-1 min-w-[120px] py-1.5 text-sm" placeholder="নাম" value={g.name} onChange={(e) => setGuest(i, 'name', e.target.value)} />
                  <input className="field w-[68px] py-1.5 text-sm" inputMode="numeric" placeholder="বয়স" value={g.age} onChange={(e) => setGuest(i, 'age', e.target.value.replace(/[^0-9]/g, ''))} />
                  <select className="field w-[110px] py-1.5 text-sm" value={g.relation} onChange={(e) => setGuest(i, 'relation', e.target.value)}>
                    <option value="">সম্পর্ক</option>
                    {RELATIONS.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                  <select className="field w-[92px] py-1.5 text-sm" value={g.tshirtSize} onChange={(e) => setGuest(i, 'tshirtSize', e.target.value)}>
                    <option value="">সাইজ</option>
                    {SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <span className={`w-14 text-center text-xs font-bold ${fee === 0 ? 'text-forest-700' : 'text-red-600'}`}>{fee === 0 ? 'ফ্রি' : '৫০০৳'}</span>
                  <button type="button" onClick={() => removeGuest(i)} className="rounded-md bg-red-50 px-2 py-1 text-xs font-bold text-red-600 hover:bg-red-100" title="মুছুন">✕</button>
                </div>
              );
            })}
          </div>
        )}
        <p className="mt-2 text-xs text-ink-muted">
          স্বয়ংক্রিয় হিসাব: রেজিঃ ৳{toBn(BASE_FEE)} + অতিথি ৳{toBn(guestFeeTotal)} + অনুদান ৳{toBn(f.donation === '' ? 0 : Number(f.donation) || 0)} =
          <span className="font-bold text-forest-700"> ৳{toBn(computedTotal)}</span>
          {' '}(অংশগ্রহণকারী {toBn(1 + guests.length)} জন)। জমা টাকা খালি রাখলে এই হিসাবই প্রযোজ্য।
        </p>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="submit" disabled={busy} className="btn btn-md btn-primary">
          {busy ? <Spinner className="border-white/40 border-t-white" /> : 'যুক্ত করুন'}
        </button>
        <button type="button" onClick={onClose} className="btn btn-md btn-ghost">বন্ধ করুন</button>
      </div>
    </form>
  );
}

const PER_PAGE = 20;

export default function RegistrationsManager() {
  const [status, setStatus] = useState('pending');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const { data, meta, loading, refetch } = useFetch('/registrations', {
    params: { status: status || undefined, q: q || undefined, page, limit: PER_PAGE },
    deps: [status, q, page],
  });
  const [busy, setBusy] = useState(null);
  const [msg, setMsg] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [detail, setDetail] = useState(null); // registration shown in the full-info modal
  const items = data || [];

  // A filter change invalidates the current page number.
  const changeStatus = (v) => { setStatus(v); setPage(1); };
  const changeQ = (v) => { setQ(v); setPage(1); };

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
        <div className="flex items-center gap-2">
          <button onClick={() => setShowAdd((v) => !v)} className={`btn btn-md whitespace-nowrap ${showAdd ? 'btn-ghost' : 'btn-primary'}`}>
            {showAdd ? '✕ বন্ধ' : '➕ অফলাইন যুক্ত করুন'}
          </button>
          <input className="field max-w-[180px] py-2 text-sm" placeholder="নাম / মোবাইল খুঁজুন" value={q} onChange={(e) => changeQ(e.target.value)} />
        </div>
      }
    >
      {showAdd && <OfflineForm onDone={refetch} onClose={() => setShowAdd(false)} />}

      <div className="mb-5 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button key={f.key} onClick={() => changeStatus(f.key)} className={`btn btn-md ${status === f.key ? 'btn-primary' : 'btn-ghost'}`}>{f.label}</button>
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
                      {r.source === 'offline' && (
                        <span className="rounded-full bg-forest-100 px-2 py-0.5 text-[11px] font-medium text-forest-700" title={`যুক্ত করেছেন: ${r.addedByName || '—'}`}>
                          🖊️ অফলাইন{r.addedByName ? ` · ${r.addedByName}` : ''}
                        </span>
                      )}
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
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <button onClick={() => setDetail(r)} className="btn btn-ghost px-3 py-1.5 text-xs" title="সম্পূর্ণ তথ্য দেখুন ও ডাউনলোড করুন">🔍 বিস্তারিত</button>
                      {r.status === 'pending' ? (
                        <>
                          <button disabled={busy === r._id} onClick={() => act(r._id, 'approve')} className="btn bg-forest-600 px-3 py-1.5 text-xs text-white hover:bg-forest-700">
                            {busy === r._id ? <Spinner className="h-4 w-4 border-white/40 border-t-white" /> : 'অনুমোদন'}
                          </button>
                          <button disabled={busy === r._id} onClick={() => act(r._id, 'reject')} className="btn bg-red-50 px-3 py-1.5 text-xs text-red-600 hover:bg-red-100">বাতিল</button>
                        </>
                      ) : <span className="text-xs text-ink-faint">{r.memberId || '—'}</span>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination meta={meta} page={page} onPage={setPage} />
        </div>
      )}

      {detail && <RegistrationDetail reg={detail} onClose={() => setDetail(null)} />}
    </Panel>
  );
}
