'use client';

import { useState } from 'react';
import Reveal from '../ui/Reveal';
import api, { apiError } from '@/lib/api';

// Accept Bengali digits too — normalise to ASCII before validating/sending.
const toEnDigits = (s) => s.replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d));

export default function SmsSubscribe() {
  const [phone, setPhone] = useState('');
  const [status, setStatus] = useState('idle'); // idle | loading | ok | err
  const [msg, setMsg] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    const p = toEnDigits(phone.trim());
    if (!/^01[3-9]\d{8}$/.test(p)) {
      setStatus('err');
      setMsg('সঠিক ১১-ডিজিটের মোবাইল নম্বর দিন (যেমন ০১৭XXXXXXXX)।');
      return;
    }
    setStatus('loading');
    setMsg('');
    try {
      const { data } = await api.post('/subscribe', { phone: p });
      setStatus('ok');
      setMsg(data?.message || 'সাবস্ক্রিপশন সফল!');
      setPhone('');
    } catch (err) {
      setStatus('err');
      setMsg(apiError(err) || 'কিছু সমস্যা হয়েছে, আবার চেষ্টা করুন।');
    }
  };

  return (
    <section className="py-16 sm:py-20">
      <div className="container-px">
        <Reveal className="relative overflow-hidden rounded-3xl border border-forest-100 bg-gradient-to-br from-forest-50 to-white p-8 shadow-soft sm:p-12">
          <div className="absolute -right-12 -top-12 h-44 w-44 rounded-full bg-gold-400/20 blur-3xl" aria-hidden />
          <div className="absolute -bottom-16 -left-12 h-48 w-48 rounded-full bg-forest-600/10 blur-3xl" aria-hidden />

          <div className="relative grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
            {/* Copy */}
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-forest-100 px-3.5 py-1.5 text-xs font-semibold text-forest-700">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
                SMS আপডেট
              </span>
              <h2 className="mt-4 font-display text-3xl font-bold leading-tight text-forest-700 sm:text-4xl">
                আপডেট পেতে সাবস্ক্রাইব করুন
              </h2>
              <p className="mt-3 max-w-md text-base leading-relaxed text-ink-muted">
                নতুন ঘোষণা, রেজিস্ট্রেশন ও পুনর্মিলনীর সব গুরুত্বপূর্ণ আপডেট সরাসরি আপনার মোবাইলে SMS-এ পৌঁছে যাবে।
              </p>
            </div>

            {/* Form / success */}
            <div className="rounded-3xl border border-hairline bg-white/80 p-6 shadow-soft backdrop-blur sm:p-7">
              {status === 'ok' ? (
                <div className="flex flex-col items-center gap-3 py-4 text-center">
                  <div className="grid h-14 w-14 place-items-center rounded-full bg-forest-100 text-forest-600">
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  </div>
                  <h3 className="font-display text-xl font-bold text-forest-700">ধন্যবাদ!</h3>
                  <p className="text-sm text-ink-muted">{msg}</p>
                  <button
                    type="button"
                    onClick={() => { setStatus('idle'); setMsg(''); }}
                    className="mt-1 text-sm font-semibold text-forest-600 hover:text-forest-700"
                  >
                    আরেকটি নম্বর যোগ করুন
                  </button>
                </div>
              ) : (
                <form onSubmit={submit} noValidate>
                  <label htmlFor="sms-phone" className="mb-1.5 block text-sm font-medium text-ink-soft">
                    মোবাইল নম্বর
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
                      </svg>
                    </span>
                    <input
                      id="sms-phone"
                      type="tel"
                      inputMode="numeric"
                      value={phone}
                      onChange={(e) => { setPhone(e.target.value); if (status === 'err') setStatus('idle'); }}
                      placeholder="মোবাইল নম্বর দিন (০১XXXXXXXXX)"
                      className="w-full rounded-xl border border-hairline bg-canvas py-3 pl-11 pr-4 text-ink outline-none transition focus:border-forest-600 focus:ring-2 focus:ring-forest-600/20"
                    />
                  </div>
                  {status === 'err' && <p className="mt-2 text-sm font-medium text-red-600">{msg}</p>}
                  <button
                    type="submit"
                    disabled={status === 'loading'}
                    className="btn btn-lg btn-primary mt-3 w-full disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {status === 'loading' ? 'পাঠানো হচ্ছে…' : 'SMS আপডেট পাবেন'}
                  </button>
                  <p className="mt-3 text-center text-xs text-ink-muted">🔒 আপনার নম্বর গোপন থাকবে — কোনো স্প্যাম নয়।</p>
                </form>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
