'use client';

import { useState, useEffect, useCallback } from 'react';
import { Alert, Spinner } from '@/components/ui/Bits';
import api, { apiError } from '@/lib/api';
import { bnDate, toBn } from '@/lib/format';

// Optional ONE-TIME event-date vote, keyed by the registrant's mobile. Shown right
// after registration so everyone gets the chance without visiting the dashboard.
// Vote once — no changes afterwards.
export default function DateVoteWidget({ mobile, title = 'অনুষ্ঠানের তারিখ নিয়ে আপনার মতামত দিন (ঐচ্ছিক) 🗳️' }) {
  const [state, setState] = useState({ loading: true, options: [], hasVoted: false, myVote: null, registered: true });
  const [mode, setMode] = useState('');
  const [custom, setCustom] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/event-vote/status', { params: { mobile } });
      setState({ loading: false, ...data.data });
    } catch (e) {
      setState((p) => ({ ...p, loading: false }));
      setErr(apiError(e));
    }
  }, [mobile]);

  useEffect(() => { if (mobile) load(); }, [mobile, load]);

  const submit = async () => {
    setErr(''); setMsg('');
    if (!mode) { setErr('একটি তারিখ বেছে নিন অথবা নিজের তারিখ প্রস্তাব করুন'); return; }
    if (mode === 'custom' && !custom) { setErr('ক্যালেন্ডার থেকে আপনার তারিখটি বেছে নিন'); return; }
    const payload = { mobile, ...(mode === 'custom' ? { suggestedDate: custom } : { choice: mode }) };
    setBusy(true);
    try {
      const { data } = await api.post('/event-vote/public', payload);
      setMsg(data.message);
      load();
    } catch (e) {
      setErr(apiError(e));
    } finally {
      setBusy(false);
    }
  };

  if (!mobile || state.loading) return null;

  // Only registered members can vote. If this mobile has no registration, guide
  // them to register first instead of showing the (doomed-to-fail) vote form.
  if (state.registered === false) {
    return (
      <div className="rounded-3xl border border-gold-200 bg-gold-50/60 p-5 text-center sm:p-6">
        <p className="font-display text-lg font-bold text-ink">এই নম্বরে কোনো রেজিস্ট্রেশন পাওয়া যায়নি</p>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-muted">
          শুধু রেজিস্টার্ড সদস্যরাই ভোট দিতে পারবেন। আপনি এখনো রেজিস্ট্রেশন না করে থাকলে আগে রেজিস্ট্রেশন সম্পন্ন করুন — এরপর এই পেজ থেকে ভোট দিতে পারবেন।
        </p>
        <a href="/registration" className="btn btn-md btn-primary mt-4">রেজিস্ট্রেশন করুন →</a>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-forest-200 bg-forest-50/50 p-5 text-left sm:p-6">
      <h3 className="font-display text-lg font-bold text-forest-700">{title}</h3>

      {state.hasVoted ? (
        <div className="mt-3 space-y-2.5">
          <Alert tone="forest">
            ✅ আপনার {state.myVote?.choice ? 'ভোট' : 'প্রস্তাবিত তারিখ'} গৃহীত হয়েছে:{' '}
            <strong>📅 {bnDate(state.myVote?.choice || state.myVote?.suggestedDate)}</strong>।{' '}
            ভোট একবারই দেওয়া যায় — ধন্যবাদ!
          </Alert>
          {state.myVote?.dateCount > 0 && (
            <div className="flex items-center justify-center gap-2 rounded-2xl bg-forest-50 px-4 py-3 text-center text-sm font-semibold text-forest-700">
              📊 আপনার নির্বাচিত তারিখে এ পর্যন্ত মোট <span className="text-lg font-bold">{toBn(state.myVote.dateCount)}</span> জন ভোট দিয়েছেন
            </div>
          )}
        </div>
      ) : (
        <>
          <p className="mt-1 text-sm text-ink-muted">
            {state.options.length
              ? 'নিচের তারিখগুলোর মধ্যে পছন্দেরটিতে ভোট দিন, অথবা ক্যালেন্ডার থেকে নিজের একটি তারিখ প্রস্তাব করুন। (একবারই দেওয়া যাবে, পরে বদলানো যাবে না)'
              : 'ক্যালেন্ডার থেকে আপনার পছন্দের একটি তারিখ প্রস্তাব করুন। (একবারই দেওয়া যাবে, পরে বদলানো যাবে না)'}
          </p>
          {msg && <div className="mt-3"><Alert tone="forest">{msg}</Alert></div>}
          {err && <div className="mt-3"><Alert tone="red">{err}</Alert></div>}

          <div className="mt-3 space-y-2.5">
            {state.options.map((d) => (
              <label key={d} className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 bg-white p-3.5 transition ${mode === d ? 'border-forest-500 bg-forest-50' : 'border-hairline hover:border-forest-300'}`}>
                <input type="radio" name="vw" checked={mode === d} onChange={() => setMode(d)} className="accent-forest-600" />
                <span className="font-medium text-ink">📅 {bnDate(d)}</span>
              </label>
            ))}
            <label className={`flex cursor-pointer flex-wrap items-center gap-3 rounded-2xl border-2 bg-white p-3.5 transition ${mode === 'custom' ? 'border-gold-400 bg-gold-50' : 'border-hairline hover:border-gold-300'}`}>
              <input type="radio" name="vw" checked={mode === 'custom'} onChange={() => setMode('custom')} className="accent-forest-600" />
              <span className="font-medium text-ink">🗓️ আমার প্রস্তাবিত তারিখ (ক্যালেন্ডার)</span>
              {mode === 'custom' && (
                <input type="date" className="field max-w-[200px] py-1.5 text-sm" value={custom} onChange={(e) => setCustom(e.target.value)} autoFocus />
              )}
            </label>
          </div>

          <button onClick={submit} disabled={busy} className="btn btn-md btn-primary mt-4">
            {busy ? <Spinner className="border-white/40 border-t-white" /> : 'ভোট জমা দিন'}
          </button>
        </>
      )}
    </div>
  );
}
