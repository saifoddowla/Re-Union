'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Alert, Spinner } from '@/components/ui/Bits';
import api, { apiError } from '@/lib/api';
import { bnDate, toBn } from '@/lib/format';

// OPEN one-vote-per-person ballot — no login, no registration, no membership.
// Anyone gives নাম / ফোন / ব্যাচ and votes ONCE. Results stay hidden until the
// person has voted; then a live bar-chart appears (poll-refreshed) so anyone can
// watch, in real time, how many votes each date is getting — but never beforehand.
const STORE_KEY = 'biahs_vote_mobile';

export default function PublicVoteWidget({
  title = 'অনুষ্ঠানের তারিখে ভোট দিন 🗳️',
  subtitle = 'যে কেউ ভোট দিতে পারবেন — রেজিস্ট্রেশন লাগবে না। একজন একবারই ভোট দিতে পারবেন।',
}) {
  const [phase, setPhase] = useState('loading'); // loading | ballot | results
  const [options, setOptions] = useState([]);
  const [results, setResults] = useState(null); // { options:[{date,count}], totalVotes, myChoice, myIsSuggestion }

  // Ballot fields
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [batch, setBatch] = useState('');
  const [mode, setMode] = useState(''); // a candidate date OR 'custom'
  const [custom, setCustom] = useState('');

  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const pollRef = useRef(null);

  const storedMobile = useCallback(() => {
    try { return localStorage.getItem(STORE_KEY) || ''; } catch (_) { return ''; }
  }, []);

  const loadResults = useCallback(async (m) => {
    if (!m) return false;
    try {
      const { data } = await api.get('/event-vote/results', { params: { mobile: m } });
      if (data.data && data.data.locked === false) {
        setResults(data.data);
        setPhase('results');
        return true;
      }
    } catch (_) { /* fall through to ballot */ }
    return false;
  }, []);

  // Initial load: if this browser already voted, jump straight to live results.
  useEffect(() => {
    let alive = true;
    (async () => {
      const m = storedMobile();
      if (m && (await loadResults(m))) return;
      try {
        const { data } = await api.get('/event-vote/options');
        if (alive) setOptions(data.data.options || []);
      } catch (_) { /* ignore */ }
      if (alive) setPhase('ballot');
    })();
    return () => { alive = false; };
  }, [storedMobile, loadResults]);

  // While showing results, quietly refresh every 20s so the tally stays live.
  useEffect(() => {
    if (phase !== 'results') return undefined;
    const m = storedMobile();
    pollRef.current = setInterval(() => loadResults(m), 20000);
    return () => clearInterval(pollRef.current);
  }, [phase, storedMobile, loadResults]);

  const submit = async () => {
    setErr('');
    if (name.trim().length < 2) { setErr('আপনার নাম লিখুন'); return; }
    if (!/^01[3-9]\d{8}$/.test(mobile.trim())) { setErr('সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন'); return; }
    if (!/^\d{4}$/.test(batch.trim())) { setErr('সঠিক ব্যাচ (SSC সাল) দিন — যেমন ২০০৫'); return; }
    if (!mode) { setErr('একটি তারিখ বেছে নিন অথবা নিজের তারিখ প্রস্তাব করুন'); return; }
    if (mode === 'custom' && !custom) { setErr('ক্যালেন্ডার থেকে আপনার তারিখটি বেছে নিন'); return; }

    const payload = {
      name: name.trim(),
      mobile: mobile.trim(),
      batch: Number(batch.trim()),
      ...(mode === 'custom' ? { suggestedDate: custom } : { choice: mode }),
    };
    setBusy(true);
    try {
      const { data } = await api.post('/event-vote/open', payload);
      try { localStorage.setItem(STORE_KEY, payload.mobile); } catch (_) { /* ignore */ }
      setResults(data.data);
      setPhase('results');
    } catch (e) {
      // Already voted from this number → show them the live results instead.
      if (e?.response?.status === 409) {
        try { localStorage.setItem(STORE_KEY, payload.mobile); } catch (_) { /* ignore */ }
        const ok = await loadResults(payload.mobile);
        if (!ok) setErr(apiError(e));
      } else {
        setErr(apiError(e));
      }
    } finally {
      setBusy(false);
    }
  };

  if (phase === 'loading') {
    return <div className="grid place-items-center py-16"><Spinner /></div>;
  }

  if (phase === 'results' && results) {
    return <VoteResults results={results} title={title} onRefresh={() => loadResults(storedMobile())} />;
  }

  // ── Ballot ────────────────────────────────────────────────
  return (
    <div className="rounded-3xl border border-forest-200 bg-forest-50/50 p-5 text-left shadow-soft sm:p-7">
      <h3 className="font-display text-xl font-bold text-forest-700">{title}</h3>
      <p className="mt-1.5 text-sm text-ink-muted">{subtitle}</p>

      {err && <div className="mt-4"><Alert tone="red">{err}</Alert></div>}

      {/* Voter identity */}
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-ink-soft">আপনার নাম</label>
          <input className="field w-full" value={name} onChange={(e) => setName(e.target.value)} placeholder="পূর্ণ নাম" maxLength={120} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-ink-soft">মোবাইল নম্বর</label>
          <input
            type="tel"
            inputMode="numeric"
            className="field w-full"
            value={mobile}
            onChange={(e) => setMobile(e.target.value.replace(/[^0-9]/g, ''))}
            placeholder="০১XXXXXXXXX"
            maxLength={11}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-ink-soft">ব্যাচ (SSC সাল)</label>
          <input
            type="tel"
            inputMode="numeric"
            className="field w-full"
            value={batch}
            onChange={(e) => setBatch(e.target.value.replace(/[^0-9]/g, ''))}
            placeholder="যেমন ২০০৫"
            maxLength={4}
          />
        </div>
      </div>

      {/* Ballot options */}
      <p className="mt-5 text-sm font-medium text-ink">
        {options.length ? 'পছন্দের তারিখটি বেছে নিন:' : 'ক্যালেন্ডার থেকে আপনার পছন্দের একটি তারিখ প্রস্তাব করুন:'}
      </p>
      <div className="mt-3 space-y-2.5">
        {options.map((d) => (
          <label key={d} className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 bg-white p-3.5 transition ${mode === d ? 'border-forest-500 bg-forest-50' : 'border-hairline hover:border-forest-300'}`}>
            <input type="radio" name="pvw" checked={mode === d} onChange={() => setMode(d)} className="accent-forest-600" />
            <span className="font-medium text-ink">📅 {bnDate(d)}</span>
          </label>
        ))}
        <label className={`flex cursor-pointer flex-wrap items-center gap-3 rounded-2xl border-2 bg-white p-3.5 transition ${mode === 'custom' ? 'border-gold-400 bg-gold-50' : 'border-hairline hover:border-gold-300'}`}>
          <input type="radio" name="pvw" checked={mode === 'custom'} onChange={() => setMode('custom')} className="accent-forest-600" />
          <span className="font-medium text-ink">🗓️ আমার প্রস্তাবিত তারিখ (ক্যালেন্ডার)</span>
          {mode === 'custom' && (
            <input type="date" className="field max-w-[200px] py-1.5 text-sm" value={custom} onChange={(e) => setCustom(e.target.value)} />
          )}
        </label>
      </div>

      <div className="mt-3 rounded-2xl bg-white/70 px-4 py-3 text-xs text-ink-muted">
        🔒 একজন <strong>একবারই</strong> ভোট দিতে পারবেন — একই নম্বর দিয়ে দ্বিতীয়বার ভোট দেওয়া যাবে না। ভোট দেওয়ার <strong>পরেই</strong> ফলাফল দেখতে পারবেন।
      </div>

      <button onClick={submit} disabled={busy} className="btn btn-lg btn-primary mt-4 w-full sm:w-auto">
        {busy ? <Spinner className="border-white/40 border-t-white" /> : 'ভোট জমা দিন →'}
      </button>
    </div>
  );
}

// Live results bar-chart — shown only after the viewer has voted.
function VoteResults({ results, title, onRefresh }) {
  const opts = results.options || [];
  const total = results.totalVotes || 0;
  const maxCount = Math.max(1, ...opts.map((o) => o.count));
  const myChoice = results.myChoice || '';
  const isSuggestion = results.myIsSuggestion;
  // A self-proposed date won't be among the admin options — surface it separately.
  const myInOptions = opts.some((o) => o.date === myChoice);

  return (
    <div className="rounded-3xl border border-forest-200 bg-white p-5 text-left shadow-soft sm:p-7">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-bold text-forest-700">{title}</h3>
          <p className="mt-1 text-sm text-ink-muted">
            লাইভ ফলাফল — মোট <strong className="text-forest-700">{toBn(total)}</strong> জন ভোট দিয়েছেন
          </p>
        </div>
        <button onClick={onRefresh} className="btn btn-md btn-ghost whitespace-nowrap text-xs">↻ রিফ্রেশ</button>
      </div>

      <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-forest-50 px-3.5 py-1.5 text-sm font-semibold text-forest-700">
        ✅ আপনার ভোট গৃহীত হয়েছে
        {myChoice ? <span>— 📅 {bnDate(myChoice)}{isSuggestion ? ' (আপনার প্রস্তাব)' : ''}</span> : null}
      </div>

      <div className="mt-5 space-y-4">
        {opts.length === 0 && (
          <p className="py-4 text-center text-sm text-ink-muted">এখনো নির্ধারিত তারিখের তালিকা নেই।</p>
        )}
        {opts.map((o) => {
          const pct = total ? Math.round((o.count / total) * 100) : 0;
          const mine = o.date === myChoice;
          return (
            <div key={o.date}>
              <div className="mb-1 flex items-center justify-between text-sm">
                <span className={`font-medium ${mine ? 'text-forest-700' : 'text-ink'}`}>
                  📅 {bnDate(o.date)} {mine && <span className="ml-1 rounded-full bg-forest-100 px-2 py-0.5 text-[11px] font-semibold text-forest-700">আপনার ভোট</span>}
                </span>
                <span className="font-semibold text-forest-700">{toBn(o.count)} ({toBn(pct)}%)</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-forest-50">
                <div
                  className={`h-full rounded-full transition-all duration-700 ease-expo ${mine ? 'bg-gold-500' : 'bg-forest-500'}`}
                  style={{ width: `${(o.count / maxCount) * 100}%` }}
                />
              </div>
            </div>
          );
        })}

        {myChoice && isSuggestion && !myInOptions && (
          <div className="rounded-2xl border border-gold-200 bg-gold-50/60 px-4 py-3 text-sm text-ink-soft">
            🗓️ আপনি নিজের প্রস্তাবিত তারিখ দিয়েছেন — <strong>{bnDate(myChoice)}</strong>। আয়োজকরা সব প্রস্তাব দেখতে পাচ্ছেন।
          </div>
        )}
      </div>
    </div>
  );
}
