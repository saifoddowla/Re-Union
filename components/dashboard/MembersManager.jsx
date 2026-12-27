'use client';

import { useState, Fragment } from 'react';
import { Panel } from './Bits';
import { Badge, Spinner, EmptyState, Alert, Pagination } from '../ui/Bits';
import ImageUpload from '../ui/ImageUpload';
import useFetch from '@/lib/useFetch';
import api, { apiError } from '@/lib/api';
import { toBn } from '@/lib/format';
import { ROLE_LABELS } from '@/lib/site';

const PER_PAGE = 20;

const BLANK = { name: '', mobile: '', password: '', role: 'member', batch: '', profession: '', email: '', photo: '', paymentStatus: 'unverified' };

export default function MembersManager() {
  const [q, setQ] = useState('');
  const [role, setRole] = useState('');
  const [page, setPage] = useState(1);
  const { data, meta, loading, refetch } = useFetch('/admin/users', {
    params: { q: q || undefined, role: role || undefined, page, limit: PER_PAGE },
    deps: [q, role, page],
  });
  const members = data || [];
  const total = meta?.total ?? members.length;

  // Any filter change invalidates the current page number.
  const changeRole = (v) => { setRole(v); setPage(1); };
  const changeQ = (v) => { setQ(v); setPage(1); };

  // Deleting the last row of the last page would otherwise strand the user on
  // an empty page.
  const reload = () => {
    if (members.length === 1 && page > 1) setPage(page - 1);
    else refetch();
  };
  const [openId, setOpenId] = useState(null);

  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState(BLANK);
  const [state, setState] = useState({ saving: false, msg: '', error: '' });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const create = async (e) => {
    e.preventDefault();
    setState({ saving: true, msg: '', error: '' });
    try {
      const { data: res } = await api.post('/admin/users', form);
      const pw = res.data?.defaultPassword;
      setState({ saving: false, msg: `${res.message}${pw ? ` · ডিফল্ট পাসওয়ার্ড: ${pw}` : ''}`, error: '' });
      setForm(BLANK);
      refetch();
    } catch (err) {
      setState({ saving: false, msg: '', error: apiError(err) });
    }
  };

  const setUserRole = async (id, newRole) => { await api.patch(`/admin/users/${id}/role`, { role: newRole }); refetch(); };
  const toggleStatus = async (u) => { await api.patch(`/admin/users/${u._id}/status`, { status: u.status === 'active' ? 'blocked' : 'active' }); refetch(); };
  const remove = async (u) => { if (window.confirm(`"${u.name}" সদস্যকে মুছে ফেলতে চান?`)) { await api.delete(`/admin/users/${u._id}`); reload(); } };

  return (
    <div className="space-y-6">
      {/* Add member */}
      <Panel
        title="নতুন সদস্য যোগ করুন"
        action={
          <button onClick={() => setShowAdd((v) => !v)} className="btn btn-md btn-primary">
            {showAdd ? 'বন্ধ করুন' : '➕ সদস্য যোগ'}
          </button>
        }
      >
        {showAdd ? (
          <form onSubmit={create} className="space-y-5">
            {state.msg && <Alert tone="forest">{state.msg}</Alert>}
            {state.error && <Alert tone="red">{state.error}</Alert>}
            <div>
              <label className="field-label">প্রোফাইল ছবি</label>
              <ImageUpload value={form.photo} onChange={(url) => setForm({ ...form, photo: url })} shape="circle" />
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <div><label className="field-label">পূর্ণ নাম *</label><input className="field" value={form.name} onChange={set('name')} required placeholder="সদস্যের নাম" /></div>
              <div><label className="field-label">মোবাইল নম্বর *</label><input className="field" value={form.mobile} onChange={set('mobile')} required placeholder="01XXXXXXXXX" inputMode="numeric" /></div>
              <div><label className="field-label">ই-মেইল</label><input className="field" type="email" value={form.email} onChange={set('email')} placeholder="example@email.com" /></div>
              <div><label className="field-label">ব্যাচ (সাল)</label><input className="field" type="number" value={form.batch} onChange={set('batch')} placeholder="যেমন: ২০০০" /></div>
              <div><label className="field-label">পেশা</label><input className="field" value={form.profession} onChange={set('profession')} placeholder="পেশা" /></div>
              <div>
                <label className="field-label">রোল</label>
                <select className="field" value={form.role} onChange={set('role')}>
                  {Object.entries(ROLE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="field-label">পাসওয়ার্ড</label>
                <input className="field" type="text" value={form.password} onChange={set('password')} placeholder="খালি রাখলে মোবাইল নম্বর হবে" />
              </div>
              <div>
                <label className="field-label">পেমেন্ট স্ট্যাটাস</label>
                <select className="field" value={form.paymentStatus} onChange={set('paymentStatus')}>
                  <option value="unverified">অযাচাইকৃত</option>
                  <option value="verified">যাচাইকৃত</option>
                </select>
              </div>
            </div>
            <p className="text-xs text-ink-muted">💡 পাসওয়ার্ড খালি রাখলে ডিফল্ট হবে সদস্যের মোবাইল নম্বর। QR এন্ট্রি পাস স্বয়ংক্রিয়ভাবে তৈরি হবে।</p>
            <button className="btn btn-md btn-primary" disabled={state.saving}>
              {state.saving ? <Spinner className="border-white/40 border-t-white" /> : 'সদস্য তৈরি করুন'}
            </button>
          </form>
        ) : (
          <p className="text-sm text-ink-muted">নতুন সদস্য সরাসরি যোগ করতে উপরের বাটনে ক্লিক করুন। যোগ করার সাথে সাথে সদস্য আইডি ও QR পাস তৈরি হবে।</p>
        )}
      </Panel>

      {/* List */}
      <Panel
        title={`সদস্য তালিকা (${toBn(total)})`}
        action={
          <div className="flex gap-2">
            <select className="field py-2 text-sm" value={role} onChange={(e) => changeRole(e.target.value)}>
              <option value="">সব রোল</option>
              <option value="member">সদস্য</option>
              <option value="moderator">মডারেটর</option>
              <option value="admin">প্রশাসক</option>
            </select>
            <input className="field max-w-[180px] py-2 text-sm" placeholder="খুঁজুন" value={q} onChange={(e) => changeQ(e.target.value)} />
          </div>
        }
      >
        {loading ? <div className="py-16 text-center"><Spinner /></div> : !members.length ? <EmptyState title="কোনো সদস্য নেই" /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead><tr className="border-b border-hairline text-left text-xs uppercase text-ink-muted">
                <th className="py-3 pr-3">নাম</th><th className="px-3 py-3">সদস্য আইডি</th><th className="px-3 py-3">ব্যাচ</th><th className="px-3 py-3">রোল</th><th className="py-3 pl-3 text-right">অ্যাকশন</th>
              </tr></thead>
              <tbody>
                {members.map((u) => (
                  <Fragment key={u._id}>
                  <tr className="border-b border-hairline/60">
                    <td className="py-3 pr-3"><div className="font-medium text-ink">{u.name}</div><div className="text-xs text-ink-muted">{toBn(u.mobile)}</div></td>
                    <td className="px-3 py-3 font-mono text-xs text-forest-700">{u.memberId || '—'}</td>
                    <td className="px-3 py-3 text-ink-soft">{toBn(u.batch)}</td>
                    <td className="px-3 py-3">
                      <select value={u.role} onChange={(e) => setUserRole(u._id, e.target.value)} className="rounded-lg border border-hairline px-2 py-1 text-xs text-ink">
                        {Object.entries(ROLE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                      </select>
                    </td>
                    <td className="py-3 pl-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => setOpenId(openId === u._id ? null : u._id)} className="rounded-lg bg-forest-50 px-2.5 py-1.5 text-xs font-medium text-forest-700 hover:bg-forest-100">{openId === u._id ? 'বন্ধ ▲' : 'বিস্তারিত ▼'}</button>
                        <button onClick={() => toggleStatus(u)} title="সক্রিয়/নিষ্ক্রিয়">
                          {u.status === 'active' ? <Badge tone="forest">সক্রিয়</Badge> : <Badge tone="red">নিষ্ক্রিয়</Badge>}
                        </button>
                        <button onClick={() => remove(u)} className="rounded-lg bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-100">মুছুন</button>
                      </div>
                    </td>
                  </tr>
                  {openId === u._id && (
                    <tr className="bg-canvas/50">
                      <td colSpan={5} className="px-3 pb-4 pt-1">
                        <div className="grid gap-4 rounded-2xl border border-hairline bg-white p-4 sm:grid-cols-2">
                          <div><div className="text-xs font-semibold uppercase tracking-wide text-ink-muted">📍 বর্তমান ঠিকানা</div><div className="mt-1 text-sm text-ink-soft">{u.currentAddress || '—'}</div></div>
                          <div><div className="text-xs font-semibold uppercase tracking-wide text-ink-muted">🏠 স্থায়ী ঠিকানা</div><div className="mt-1 text-sm text-ink-soft">{u.permanentAddress || '—'}</div></div>
                          <div><div className="text-xs font-semibold uppercase tracking-wide text-ink-muted">পেশা</div><div className="mt-1 text-sm text-ink-soft">{u.profession || '—'}</div></div>
                          <div><div className="text-xs font-semibold uppercase tracking-wide text-ink-muted">ই-মেইল</div><div className="mt-1 text-sm text-ink-soft">{u.email || '—'}</div></div>
                        </div>
                      </td>
                    </tr>
                  )}
                  </Fragment>
                ))}
              </tbody>
            </table>
            <Pagination meta={meta} page={page} onPage={setPage} />
          </div>
        )}
      </Panel>
    </div>
  );
}
