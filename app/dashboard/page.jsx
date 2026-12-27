'use client';

import { useState } from 'react';
import DashboardShell from '@/components/dashboard/DashboardShell';
import { Panel } from '@/components/dashboard/Bits';
import AlumniCard from '@/components/dashboard/AlumniCard';
import MemberMemorialCard from '@/components/dashboard/MemberMemorialCard';
import DateVote from '@/components/dashboard/DateVote';
import { StatusBadge, Spinner, EmptyState, Alert } from '@/components/ui/Bits';
import { NoticeCard } from '@/components/ui/Cards';
import ImageUpload from '@/components/ui/ImageUpload';
import useFetch from '@/lib/useFetch';
import { useAuth } from '@/lib/auth';
import api, { apiError } from '@/lib/api';
import { toBn, bnDate } from '@/lib/format';
import { useSettings } from '@/lib/settings';

const NAV = [
  { key: 'card', label: 'অ্যালামনাই কার্ড', icon: '🪪' },
  { key: 'memorial', label: 'স্মারক কার্ড', icon: '🖼️' },
  { key: 'profile', label: 'আমার প্রোফাইল', icon: '👤' },
  { key: 'edit', label: 'প্রোফাইল এডিট', icon: '✏️' },
  { key: 'qr', label: 'QR এন্ট্রি পাস', icon: '🎫' },
  { key: 'batch', label: 'আমার ব্যাচ', icon: '🎓' },
  { key: 'vote', label: 'তারিখ ভোটিং', icon: '🗳️' },
  { key: 'notices', label: 'নোটিশ', icon: '📢' },
];

export default function MemberDashboard() {
  const [tab, setTab] = useState('card');
  const { settings } = useSettings();
  // আড্ডা lives on its own page — surface it in the sidebar so members can find it.
  const nav = settings.featureFeed
    ? [...NAV, { key: 'feed', label: 'আড্ডা (কমিউনিটি)', icon: '💬', href: '/feed' }]
    : NAV;
  return (
    <DashboardShell minRole="member" title="সদস্য ড্যাশবোর্ড" nav={nav} active={tab} onSelect={setTab}>
      {tab === 'card' && <AlumniCard />}
      {tab === 'memorial' && <MemberMemorialCard />}
      {tab === 'profile' && <Profile />}
      {tab === 'edit' && <ProfileEdit />}
      {tab === 'qr' && <QrPass />}
      {tab === 'batch' && <MyBatch />}
      {tab === 'vote' && <DateVote />}
      {tab === 'notices' && <Notices />}
    </DashboardShell>
  );
}

function ProfileEdit() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '', email: user?.email || '', profession: user?.profession || '',
    photo: user?.photo || '', currentAddress: user?.currentAddress || '', permanentAddress: user?.permanentAddress || '',
  });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [s1, setS1] = useState({ loading: false, msg: '', error: '' });
  const [s2, setS2] = useState({ loading: false, msg: '', error: '' });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const saveProfile = async (e) => {
    e.preventDefault();
    setS1({ loading: true, msg: '', error: '' });
    try {
      const { data } = await api.patch('/member/profile', form);
      setUser(data.data);
      setS1({ loading: false, msg: 'প্রোফাইল সফলভাবে হালনাগাদ হয়েছে', error: '' });
    } catch (err) {
      setS1({ loading: false, msg: '', error: apiError(err) });
    }
  };

  const changePw = async (e) => {
    e.preventDefault();
    setS2({ loading: true, msg: '', error: '' });
    try {
      const { data } = await api.patch('/auth/change-password', pw);
      setS2({ loading: false, msg: data.message, error: '' });
      setPw({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setS2({ loading: false, msg: '', error: apiError(err) });
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Panel title="প্রোফাইল তথ্য সম্পাদনা" className="lg:col-span-2">
        <form onSubmit={saveProfile} className="space-y-5">
          {s1.msg && <Alert tone="forest">{s1.msg}</Alert>}
          {s1.error && <Alert tone="red">{s1.error}</Alert>}
          <div>
            <label className="field-label">প্রোফাইল ছবি</label>
            <ImageUpload value={form.photo} onChange={(url) => setForm({ ...form, photo: url })} shape="circle" />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div><label className="field-label">পূর্ণ নাম</label><input className="field" value={form.name} onChange={set('name')} /></div>
            <div><label className="field-label">ই-মেইল</label><input className="field" type="email" value={form.email} onChange={set('email')} /></div>
            <div className="sm:col-span-2"><label className="field-label">পেশা</label><input className="field" value={form.profession} onChange={set('profession')} /></div>
            <div><label className="field-label">বর্তমান ঠিকানা</label><textarea className="field min-h-[80px]" value={form.currentAddress} onChange={set('currentAddress')} /></div>
            <div><label className="field-label">স্থায়ী ঠিকানা</label><textarea className="field min-h-[80px]" value={form.permanentAddress} onChange={set('permanentAddress')} /></div>
          </div>
          <button className="btn btn-md btn-primary" disabled={s1.loading}>{s1.loading ? <Spinner className="border-white/40 border-t-white" /> : 'পরিবর্তন সংরক্ষণ করুন'}</button>
        </form>
      </Panel>

      <Panel title="পাসওয়ার্ড পরিবর্তন">
        <form onSubmit={changePw} className="space-y-4">
          {s2.msg && <Alert tone="forest">{s2.msg}</Alert>}
          {s2.error && <Alert tone="red">{s2.error}</Alert>}
          <div><label className="field-label">বর্তমান পাসওয়ার্ড</label><input className="field" type="password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} required /></div>
          <div><label className="field-label">নতুন পাসওয়ার্ড</label><input className="field" type="password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} required minLength={6} /></div>
          <button className="btn btn-md btn-primary w-full" disabled={s2.loading}>{s2.loading ? <Spinner className="border-white/40 border-t-white" /> : 'পাসওয়ার্ড আপডেট করুন'}</button>
        </form>
      </Panel>
    </div>
  );
}

function Profile() {
  const { user } = useAuth();
  const { data, loading } = useFetch('/member/profile');
  const p = data || user;
  if (loading) return <Spinner />;
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Panel title="ব্যক্তিগত তথ্য" className="lg:col-span-2">
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
          <div className="grid h-28 w-28 shrink-0 place-items-center overflow-hidden rounded-3xl bg-gradient-to-br from-forest-100 to-forest-50 text-5xl ring-1 ring-forest-100">
            {p.photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.photo} alt={p.name} className="h-full w-full object-cover" />
            ) : '👤'}
          </div>
          <dl className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="নাম" value={p.name} />
            <Field label="সদস্য আইডি" value={<span className="font-mono text-forest-700">{p.memberId || '—'}</span>} />
            <Field label="মোবাইল" value={toBn(p.mobile)} />
            <Field label="ব্যাচ" value={toBn(p.batch)} />
            <Field label="পেশা" value={p.profession || '—'} />
            <Field label="ই-মেইল" value={p.email || '—'} />
          </dl>
        </div>
      </Panel>
      <div className="space-y-6">
        <Panel title="স্ট্যাটাস">
          <div className="space-y-4">
            <Row label="রেজিস্ট্রেশন" node={<StatusBadge status={p.registration?.status || 'approved'} />} />
            <Row label="পেমেন্ট" node={<StatusBadge status={p.paymentStatus} />} />
          </div>
        </Panel>
        <Alert tone="gold">নিরাপত্তার জন্য প্রথম লগইনের পর পাসওয়ার্ড পরিবর্তন করুন।</Alert>
      </div>
    </div>
  );
}

function QrPass() {
  const { settings } = useSettings();
  const { data, loading, error } = useFetch('/member/qr-pass');
  if (loading) return <Spinner />;
  if (error || !data) return <EmptyState icon="🎫" title="QR পাস এখনো তৈরি হয়নি" subtitle="রেজিস্ট্রেশন অনুমোদনের পর আপনার QR এন্ট্রি পাস তৈরি হবে।" />;
  return (
    <div className="mx-auto max-w-md">
      <div className="card overflow-hidden">
        <div className="bg-forest-700 px-6 py-5 text-center text-white">
          <p className="text-xs uppercase tracking-widest text-gold-200">ডিজিটাল এন্ট্রি পাস</p>
          <h2 className="font-display text-2xl font-bold">{settings.siteName}</h2>
        </div>
        <div className="p-8 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={data.qrDataUrl} alt="QR পাস" className="mx-auto h-56 w-56 rounded-2xl border border-hairline" />
          <h3 className="mt-5 font-display text-xl font-bold text-ink">{data.name}</h3>
          <p className="font-mono text-forest-700">{data.memberId}</p>
          <p className="mt-1 text-sm text-ink-muted">ব্যাচ {toBn(data.batch)} · অনুষ্ঠান {bnDate(data.eventDate)}</p>
          <p className="mt-4 rounded-xl bg-gold-50 px-4 py-2 text-xs text-gold-700">অনুষ্ঠানের দিন প্রবেশদ্বারে এই QR কোডটি স্ক্যান করুন।</p>
          <button onClick={() => window.print()} className="btn btn-md btn-primary mt-5 w-full">পাস ডাউনলোড / প্রিন্ট</button>
        </div>
      </div>
    </div>
  );
}

function MyBatch() {
  const { data, loading } = useFetch('/member/my-batch');
  if (loading) return <Spinner />;
  const members = data?.members || [];
  return (
    <Panel title={`আমার ব্যাচ — ${toBn(data?.batch?.year || '')}`}>
      {members.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {members.map((m) => (
            <div key={m._id} className="flex items-center gap-3 rounded-2xl border border-hairline p-3">
              <div className="grid h-10 w-10 place-items-center rounded-full bg-forest-50 text-lg">👤</div>
              <div className="min-w-0"><p className="truncate font-medium text-ink">{m.name}</p><p className="truncate text-xs text-ink-muted">{m.profession || m.memberId}</p></div>
            </div>
          ))}
        </div>
      ) : <EmptyState icon="🎓" title="ব্যাচের সদস্য তথ্য নেই" />}
    </Panel>
  );
}

function Notices() {
  const { data, loading } = useFetch('/member/notices');
  if (loading) return <Spinner />;
  const notices = data || [];
  return notices.length ? (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {notices.map((n) => <NoticeCard key={n._id} notice={n} />)}
    </div>
  ) : <EmptyState icon="📢" title="কোনো নোটিশ নেই" />;
}

function Field({ label, value }) {
  return <div><dt className="text-xs text-ink-muted">{label}</dt><dd className="mt-0.5 font-medium text-ink">{value}</dd></div>;
}
function Row({ label, node }) {
  return <div className="flex items-center justify-between rounded-2xl bg-canvas/60 px-4 py-3"><span className="text-sm text-ink-soft">{label}</span>{node}</div>;
}
