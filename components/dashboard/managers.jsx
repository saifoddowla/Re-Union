'use client';

import { useState } from 'react';
import CollectionManager from './CollectionManager';
import { Panel } from './Bits';
import { Badge, Spinner, EmptyState, Alert } from '../ui/Bits';
import ImageUpload from '../ui/ImageUpload';
import useFetch from '@/lib/useFetch';
import api, { apiError } from '@/lib/api';
import { useSettings } from '@/lib/settings';
import { bnDate, toBn } from '@/lib/format';
import { TIER_LABELS } from '@/lib/site';

/* ───────── Committee ───────── */
export function CommitteeManager() {
  return (
    <CollectionManager
      title="কমিটি সদস্য"
      endpoint="/committee"
      blank={{ name: '', role: 'সদস্য', designation: '', phone: '', batch: '', photo: '', order: 0 }}
      fields={[
        { name: 'photo', label: 'ছবি', type: 'image', shape: 'circle' },
        { name: 'name', label: 'নাম', type: 'text', required: true, full: true },
        { name: 'role', label: 'পদবি', type: 'text', placeholder: 'উপদেষ্টা / আহ্বায়ক / সদস্য' },
        { name: 'designation', label: 'পেশাগত পরিচয়', type: 'text' },
        { name: 'phone', label: 'মোবাইল (যোগাযোগ পেজে দেখাবে)', type: 'text', placeholder: '01XXXXXXXXX' },
        { name: 'batch', label: 'ব্যাচ', type: 'number' },
        { name: 'order', label: 'ক্রম', type: 'number' },
      ]}
      renderItem={(m) => (
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-forest-50 text-lg">
            {m.photo ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={m.photo} alt={m.name} className="h-full w-full object-cover" /> : '👤'}
          </div>
          <div className="min-w-0"><p className="truncate font-medium text-ink">{m.name}</p><p className="truncate text-xs text-ink-muted">{m.role}{m.designation ? ` · ${m.designation}` : ''}</p></div>
        </div>
      )}
    />
  );
}

/* ───────── Gallery ───────── */
export function GalleryManager() {
  return (
    <CollectionManager
      title="গ্যালারি আইটেম"
      endpoint="/gallery"
      blank={{ title: '', type: 'image', category: 'old', url: '', thumbnail: '', order: 0 }}
      fields={[
        { name: 'url', label: 'ছবি / ভিডিও', type: 'imagetext', full: true },
        { name: 'title', label: 'শিরোনাম', type: 'text', full: true },
        { name: 'type', label: 'ধরন', type: 'select', options: [{ value: 'image', label: 'ছবি' }, { value: 'video', label: 'ভিডিও' }] },
        { name: 'category', label: 'বিভাগ', type: 'select', options: [
          { value: 'old', label: 'পুরাতন স্মৃতি' }, { value: 'school', label: 'বিদ্যালয় জীবন' },
          { value: 'preparation', label: 'প্রস্তুতি' }, { value: 'day', label: 'পুনর্মিলনী দিবস' }] },
        { name: 'order', label: 'ক্রম', type: 'number' },
      ]}
      renderItem={(g) => (
        <div className="flex items-center gap-3">
          {g.url && /* eslint-disable-next-line @next/next/no-img-element */ <img src={g.thumbnail || g.url} alt={g.title} className="h-10 w-14 shrink-0 rounded-lg object-cover" />}
          <div className="min-w-0"><p className="truncate font-medium text-ink">{g.title || 'শিরোনামহীন'}</p><p className="text-xs text-ink-muted">{g.type === 'video' ? 'ভিডিও' : 'ছবি'}</p></div>
        </div>
      )}
    />
  );
}

/* ───────── Featured Videos (gallery page) ───────── */
export function VideosManager() {
  return (
    <div className="space-y-4">
      <Alert tone="gold">গ্যালারি পেজের নিচে সর্বোচ্চ <strong>৩টি</strong> ইউটিউব ভিডিও দেখাবে। &ldquo;ক্রম&rdquo; নম্বর ছোট হলে আগে দেখাবে।</Alert>
      <CollectionManager
        title="ভিডিও"
        endpoint="/videos"
        blank={{ title: '', youtubeUrl: '', order: 0 }}
        fields={[
          { name: 'youtubeUrl', label: 'ইউটিউব ভিডিও লিংক', type: 'text', required: true, full: true, placeholder: 'https://www.youtube.com/watch?v=...' },
          { name: 'title', label: 'শিরোনাম (ঐচ্ছিক)', type: 'text', full: true },
          { name: 'order', label: 'ক্রম', type: 'number' },
        ]}
        renderItem={(v) => (
          <div className="min-w-0">
            <p className="truncate font-medium text-ink">{v.title || 'ভিডিও'}</p>
            <p className="truncate text-xs text-ink-muted">{v.youtubeUrl}</p>
          </div>
        )}
      />
    </div>
  );
}

/* ───────── Leadership messages / বাণী ───────── */
export function MessagesManager() {
  return (
    <div className="space-y-4">
      <Alert tone="gold">প্রধান শিক্ষক, সভাপতি, সহ সভাপতি — যেকোনো সংখ্যক বাণী কার্ড যোগ করুন। হোমপেজে &ldquo;ক্রম&rdquo; অনুযায়ী সাজানো হবে (ছোট নম্বর আগে)।</Alert>
      <CollectionManager
        title="বাণী"
        endpoint="/leader-messages"
        blank={{ name: '', designation: '', message: '', photo: '', order: 0 }}
        fields={[
          { name: 'photo', label: 'ছবি', type: 'image', shape: 'circle' },
          { name: 'name', label: 'নাম', type: 'text', required: true, full: true },
          { name: 'designation', label: 'পদবি', type: 'text', placeholder: 'যেমন: প্রধান শিক্ষক / সভাপতি / সহ সভাপতি' },
          { name: 'order', label: 'ক্রম', type: 'number' },
          { name: 'message', label: 'বার্তা / বাণী', type: 'textarea', full: true },
        ]}
        renderItem={(m) => (
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-forest-50 text-lg">
              {m.photo ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={m.photo} alt={m.name} className="h-full w-full object-cover" /> : '👤'}
            </div>
            <div className="min-w-0"><p className="truncate font-medium text-ink">{m.name || 'নাম নেই'}</p><p className="truncate text-xs text-ink-muted">{m.designation}</p></div>
          </div>
        )}
      />
    </div>
  );
}

/* ───────── Timeline ───────── */
export function TimelineManager() {
  return (
    <CollectionManager
      title="টাইমলাইন ধাপ"
      endpoint="/timeline"
      blank={{ title: '', label: '', description: '', status: 'upcoming', order: 0 }}
      fields={[
        { name: 'title', label: 'শিরোনাম', type: 'text', required: true, full: true },
        { name: 'label', label: 'সময়/তারিখ', type: 'text', placeholder: 'যেমন: জুলাই ১৯' },
        { name: 'status', label: 'অবস্থা', type: 'select', options: [
          { value: 'done', label: 'সম্পন্ন' }, { value: 'active', label: 'চলমান' }, { value: 'upcoming', label: 'আসন্ন' }] },
        { name: 'description', label: 'বিবরণ', type: 'textarea' },
        { name: 'order', label: 'ক্রম', type: 'number' },
      ]}
      renderItem={(t) => (
        <div><div className="flex items-center gap-2"><Badge tone={t.status === 'done' ? 'forest' : t.status === 'active' ? 'gold' : 'slate'}>{t.label}</Badge></div><p className="mt-1 truncate font-medium text-ink">{t.title}</p></div>
      )}
    />
  );
}

/* ───────── Batches ───────── */
export function BatchesManager() {
  return (
    <CollectionManager
      title="ব্যাচ"
      endpoint="/batches"
      blank={{ year: '', totalMembers: 0, registeredMembers: 0, attendance: 0, representative: { name: '', mobile: '' } }}
      fields={[
        { name: 'year', label: 'ব্যাচ (সাল)', type: 'number', required: true },
        { name: 'representative.name', label: 'ব্যাচ প্রতিনিধির নাম', type: 'text', full: true },
        { name: 'representative.mobile', label: 'প্রতিনিধির মোবাইল', type: 'text' },
        { name: 'totalMembers', label: 'মোট সদস্য (আনুমানিক)', type: 'number' },
        { name: 'attendance', label: 'উপস্থিতি', type: 'number' },
      ]}
      renderItem={(b) => (
        <div>
          <div className="flex items-center justify-between">
            <p className="font-semibold text-forest-700">ব্যাচ {toBn(b.year)}</p>
            <p className="text-xs text-ink-muted">{toBn(b.registeredMembers)}/{toBn(b.totalMembers)} সদস্য</p>
          </div>
          {b.representative?.name && (
            <p className="mt-0.5 text-xs text-ink-muted">প্রতিনিধি: <span className="font-medium text-ink-soft">{b.representative.name}</span>{b.representative.mobile ? ` · ${toBn(b.representative.mobile)}` : ''}</p>
          )}
        </div>
      )}
    />
  );
}

/* ───────── Contact inbox ───────── */
export function ContactInbox() {
  const { data, loading, refetch } = useFetch('/contact');
  const items = data || [];
  const remove = async (id) => { await api.delete(`/contact/${id}`); refetch(); };
  return (
    <Panel title={`যোগাযোগ বার্তা (${items.length})`}>
      {loading ? <Spinner /> : !items.length ? <EmptyState icon="✉️" title="কোনো বার্তা নেই" /> : (
        <ul className="space-y-3">
          {items.map((c) => (
            <li key={c._id} className="rounded-2xl border border-hairline p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-ink">{c.name} {c.email && <span className="text-xs font-normal text-ink-muted">· {c.email}</span>}</p>
                  <p className="mt-1 text-sm text-ink-soft">{c.message}</p>
                  <p className="mt-2 text-xs text-ink-faint">{bnDate(c.createdAt)}</p>
                </div>
                <button onClick={() => remove(c._id)} className="shrink-0 rounded-lg bg-red-50 px-2.5 py-1.5 text-xs text-red-600 hover:bg-red-100">মুছুন</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

/* ───────── SMS subscribers ───────── */
export function SubscribersInbox() {
  const { data, loading, refetch } = useFetch('/subscribe');
  const items = data || [];
  const [copied, setCopied] = useState(false);

  const remove = async (id) => {
    // eslint-disable-next-line no-alert
    if (!window.confirm('এই সাবস্ক্রাইবার মুছে ফেলবেন?')) return;
    try { await api.delete(`/subscribe/${id}`); refetch(); } catch (_) { /* ignore */ }
  };

  const copyAll = async () => {
    try {
      await navigator.clipboard.writeText(items.map((s) => s.phone).join(', '));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch (_) { /* clipboard blocked */ }
  };

  const exportCsv = () => {
    const rows = [['phone', 'active', 'subscribedAt'], ...items.map((s) => [s.phone, s.active !== false, new Date(s.createdAt).toISOString()])];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'biahs-sms-subscribers.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Panel
      title={`SMS সাবস্ক্রাইবার (${toBn(items.length)})`}
      action={
        items.length ? (
          <div className="flex gap-2">
            <button onClick={copyAll} className="rounded-lg border border-hairline px-3 py-1.5 text-xs font-semibold text-ink-soft hover:bg-canvas">{copied ? '✓ কপি হয়েছে' : 'সব নম্বর কপি'}</button>
            <button onClick={exportCsv} className="rounded-lg bg-forest-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-forest-700">CSV ডাউনলোড</button>
          </div>
        ) : null
      }
    >
      {loading ? <Spinner /> : !items.length ? <EmptyState icon="📱" title="কোনো সাবস্ক্রাইবার নেই" subtitle="হোমপেজের SMS সাবস্ক্রাইব সেকশন থেকে নম্বর জমা হবে।" /> : (
        <>
          <Alert tone="gold">এই নম্বরগুলো সংগৃহীত হয়েছে — SMS পাঠাতে একটি SMS-গেটওয়ে ইন্টিগ্রেশন লাগবে (এখনো যুক্ত নয়)। এখন নম্বরগুলো কপি/CSV করে ম্যানুয়ালি ব্যবহার করা যায়।</Alert>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((s) => (
              <li key={s._id} className="flex items-center justify-between gap-2 rounded-xl border border-hairline px-3 py-2">
                <div className="min-w-0">
                  <p className="font-mono text-sm text-ink">{toBn(s.phone)}</p>
                  <p className="text-[11px] text-ink-faint">{bnDate(s.createdAt)}</p>
                </div>
                <button onClick={() => remove(s._id)} className="shrink-0 rounded-lg bg-red-50 px-2 py-1 text-xs text-red-600 hover:bg-red-100" aria-label="মুছুন">✕</button>
              </li>
            ))}
          </ul>
        </>
      )}
    </Panel>
  );
}

/* ───────── Site settings editor ───────── */
const SETTING_FIELDS = [
  { group: 'পরিচিতি', items: [
    ['siteName', 'সাইটের নাম'], ['schoolName', 'বিদ্যালয়ের নাম'], ['schoolShort', 'সংক্ষিপ্ত (লোগো অক্ষর)'],
    ['slogan', 'স্লোগান'], ['established', 'প্রতিষ্ঠা সাল', 'number'], ['location', 'অবস্থান'],
  ] },
  { group: 'যোগাযোগ', items: [
    ['address', 'ঠিকানা'], ['phone', 'ফোন'], ['email', 'ই-মেইল'], ['facebook', 'Facebook লিংক'],
  ] },
  { group: 'অনুষ্ঠান', items: [
    ['eventDate', 'অনুষ্ঠানের তারিখ (ISO)'], ['eventDateLabel', 'তারিখ লেবেল'], ['registrationFee', 'রেজিস্ট্রেশন ফি', 'number'],
  ] },
  { group: 'হিরো সেকশন', items: [
    ['heroTitleLine1', 'হিরো শিরোনাম ১'], ['heroTitleLine2', 'হিরো শিরোনাম ২'], ['heroSubtitle', 'হিরো সাবটাইটেল'],
  ] },
];

export function SettingsManager() {
  const { settings, reload } = useSettings();
  const [form, setForm] = useState(settings);
  const [logo, setLogo] = useState(settings.logo || '');
  const [state, setState] = useState({ saving: false, msg: '', error: '' });

  const save = async (e) => {
    e.preventDefault();
    setState({ saving: true, msg: '', error: '' });
    try {
      const payload = { ...form, logo };
      await api.put('/settings', payload);
      await reload();
      setState({ saving: false, msg: 'সেটিংস সংরক্ষিত হয়েছে — সাইটে তাৎক্ষণিক প্রতিফলিত হবে', error: '' });
    } catch (err) {
      setState({ saving: false, msg: '', error: apiError(err) });
    }
  };

  return (
    <form onSubmit={save} className="space-y-6">
      {state.msg && <Alert tone="forest">{state.msg}</Alert>}
      {state.error && <Alert tone="red">{state.error}</Alert>}

      <Panel title="লোগো">
        <ImageUpload value={logo} onChange={setLogo} shape="square" label="লোগো আপলোড" />
      </Panel>

      {SETTING_FIELDS.map((sec) => (
        <Panel key={sec.group} title={sec.group}>
          <div className="grid gap-5 sm:grid-cols-2">
            {sec.items.map(([key, label, type]) => (
              <div key={key} className={key === 'slogan' || key === 'address' || key === 'heroSubtitle' ? 'sm:col-span-2' : ''}>
                <label className="field-label">{label}</label>
                <input
                  className="field"
                  type={type === 'number' ? 'number' : 'text'}
                  value={form[key] ?? ''}
                  onChange={(e) => setForm({ ...form, [key]: type === 'number' ? e.target.value : e.target.value })}
                />
              </div>
            ))}
          </div>
        </Panel>
      ))}

      <Panel title="অনুষ্ঠানের তারিখ ভোটিং অপশন (সর্বোচ্চ ৩টি)">
        <p className="mb-4 text-sm text-ink-muted">
          ক্যালেন্ডার থেকে সম্ভাব্য ৩টি তারিখ বেছে দিন — অনুমোদিত (পেমেন্ট-সম্পন্ন) সদস্যরা ড্যাশবোর্ড থেকে এগুলোতে ভোট দেবেন,
          অথবা নিজের একটি তারিখ প্রস্তাব করবেন। ফলাফল &ldquo;তারিখ ভোটিং&rdquo; ট্যাবে দেখা যাবে। খালি রাখলে শুধু সদস্যদের নিজস্ব প্রস্তাব চালু থাকবে।
        </p>
        <div className="grid gap-5 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i}>
              <label className="field-label">তারিখ অপশন {toBn(i + 1)}</label>
              <input
                type="date"
                className="field"
                value={(form.eventDateOptions || [])[i] ?? ''}
                onChange={(e) => {
                  const next = [...(form.eventDateOptions || ['', '', ''])];
                  next[i] = e.target.value;
                  setForm({ ...form, eventDateOptions: next });
                }}
              />
              {(form.eventDateOptions || [])[i] && (
                <p className="mt-1.5 text-xs font-medium text-forest-600">📅 {bnDate((form.eventDateOptions)[i])}</p>
              )}
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="পেমেন্ট নম্বর (রেজিস্ট্রেশন পেজে দেখাবে)">
        <div className="grid gap-5 sm:grid-cols-3">
          {['bkash', 'nagad', 'rocket'].map((m) => (
            <div key={m}>
              <label className="field-label">{TIER_LABELS[m] || ({ bkash: 'বিকাশ', nagad: 'নগদ', rocket: 'রকেট' })[m]}</label>
              <input className="field" value={form.paymentNumbers?.[m] ?? ''} onChange={(e) => setForm({ ...form, paymentNumbers: { ...form.paymentNumbers, [m]: e.target.value } })} />
            </div>
          ))}
        </div>
      </Panel>

      <button className="btn btn-lg btn-primary w-full" disabled={state.saving}>
        {state.saving ? <Spinner className="border-white/40 border-t-white" /> : 'সকল সেটিংস সংরক্ষণ করুন'}
      </button>
    </form>
  );
}
