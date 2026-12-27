'use client';

import { useState } from 'react';
import SiteShell from '@/components/SiteShell';
import PageHero from '@/components/ui/PageHero';
import Section from '@/components/ui/Section';
import Reveal from '@/components/ui/Reveal';
import { Alert, Spinner } from '@/components/ui/Bits';
import api, { apiError } from '@/lib/api';
import useFetch from '@/lib/useFetch';
import { useSettings } from '@/lib/settings';

// ⚙️ কমিটি কন্টাক্ট placeholder — আসল নাম+মোবাইল পেলে এখানে বদলান
// (অথবা অ্যাডমিন কমিটি সদস্যে phone যোগ করলে সেটাই স্বয়ংক্রিয়ভাবে দেখাবে):
const PLACEHOLDER_CONTACTS = [
  { name: '[কমিটি সদস্য ১]', role: 'আহ্বায়ক', phone: '01700000010' },
  { name: '[কমিটি সদস্য ২]', role: 'সদস্য সচিব', phone: '01700000011' },
  { name: '[কমিটি সদস্য ৩]', role: 'কোষাধ্যক্ষ', phone: '01700000012' },
];

export default function ContactPage() {
  const { settings: SITE } = useSettings();
  const { data: committeeData } = useFetch('/committee');
  const committeeWithPhone = (committeeData || []).filter((m) => m.phone);
  const contacts = committeeWithPhone.length ? committeeWithPhone : PLACEHOLDER_CONTACTS;
  const INFO = [
    { icon: '📍', label: 'ঠিকানা', value: SITE.address },
    { icon: '📞', label: 'ফোন', value: SITE.phone },
    { icon: '✉️', label: 'ই-মেইল', value: SITE.email },
    { icon: '🌐', label: 'সোশ্যাল', value: 'Facebook পেজ', href: SITE.facebook },
  ];
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [state, setState] = useState({ loading: false, ok: false, error: '' });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setState({ loading: true, ok: false, error: '' });
    try {
      const { data } = await api.post('/contact', form);
      setState({ loading: false, ok: data.message, error: '' });
      setForm({ name: '', email: '', message: '' });
    } catch (err) {
      setState({ loading: false, ok: false, error: apiError(err) });
    }
  };

  return (
    <SiteShell>
      <PageHero eyebrow="যোগাযোগ" title="আমাদের সাথে যোগাযোগ করুন" subtitle="যেকোনো জিজ্ঞাসা বা পরামর্শের জন্য নিচের ফর্মটি পূরণ করুন।" />
      <Section>
        <div className="grid gap-8 lg:grid-cols-2">
          {/* Info — solid green panel */}
          <Reveal className="space-y-6">
            <div className="overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-forest-800 to-forest-900 p-7 shadow-lift ring-1 ring-forest-900/40">
              <h2 className="font-display text-xl font-bold text-gold-200">যোগাযোগের তথ্য</h2>
              <ul className="mt-5 space-y-4">
                {INFO.map((i) => (
                  <li key={i.label} className="flex items-start gap-3.5">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/10 text-lg">{i.icon}</span>
                    <div>
                      <div className="text-xs uppercase tracking-wide text-gold-200/80">{i.label}</div>
                      {i.href ? (
                        <a href={i.href} target="_blank" rel="noreferrer" className="font-medium text-white hover:text-gold-200">{i.value}</a>
                      ) : <div className="font-medium text-white">{i.value}</div>}
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Committee contacts */}
            <div className="card p-6">
              <h3 className="font-display text-lg font-semibold text-forest-700">কমিটির সদস্যদের যোগাযোগ</h3>
              <ul className="mt-4 divide-y divide-hairline">
                {contacts.map((m, i) => (
                  <li key={m._id || i} className="flex items-center justify-between gap-3 py-3">
                    <div>
                      <div className="font-medium text-ink">{m.name}</div>
                      <div className="text-xs text-forest-600">{m.role}</div>
                    </div>
                    <a href={`tel:${m.phone}`} className="flex items-center gap-1.5 text-sm font-semibold text-forest-700 hover:text-forest-600">📞 {m.phone}</a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="overflow-hidden rounded-3xl border border-hairline shadow-soft">
              <iframe
                title="মানচিত্র"
                className="h-56 w-full"
                loading="lazy"
                src="https://www.openstreetmap.org/export/embed.html?bbox=89.78%2C24.72%2C89.92%2C24.82&layer=mapnik"
              />
            </div>
          </Reveal>

          {/* Form */}
          <Reveal delay={120} as="form" className="card space-y-5 p-7">
            <h2 className="font-display text-2xl font-semibold text-forest-700">বার্তা পাঠান</h2>
            {state.ok && <Alert tone="forest">{state.ok}</Alert>}
            {state.error && <Alert tone="red">{state.error}</Alert>}
            <div><label className="field-label">নাম *</label><input className="field" value={form.name} onChange={set('name')} required placeholder="আপনার নাম" /></div>
            <div><label className="field-label">ই-মেইল</label><input className="field" type="email" value={form.email} onChange={set('email')} placeholder="example@email.com" /></div>
            <div><label className="field-label">বার্তা *</label><textarea className="field min-h-[140px]" value={form.message} onChange={set('message')} required placeholder="আপনার বার্তা লিখুন…" /></div>
            <button onClick={submit} disabled={state.loading} className="btn btn-lg btn-primary w-full">
              {state.loading ? <Spinner className="border-white/40 border-t-white" /> : 'বার্তা পাঠান →'}
            </button>
          </Reveal>
        </div>
      </Section>
    </SiteShell>
  );
}
