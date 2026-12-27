'use client';

import { useState, useEffect, useCallback } from 'react';
import { Panel } from './Bits';
import { Alert, Spinner } from '../ui/Bits';
import api, { apiError } from '@/lib/api';
import { bnDate, toBn } from '@/lib/format';
import { useAuth } from '@/lib/auth';

// Member-side event-date voting: pick one of the admin's candidate dates, or
// propose your own from a calendar. ONE vote per member — once cast, it cannot
// be changed. After voting the member sees the FULL live results (every date's
// tally), just like any other voter.
export default function DateVote() {
  const { user } = useAuth();
  const [state, setState] = useState({ loading: true, options: [], myVote: null, hasVoted: false });
  const [results, setResults] = useState(null); // full tally after voting
  const [mode, setMode] = useState(''); // '' | option (ISO date) | 'custom'
  const [custom, setCustom] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const loadResults = useCallback(async () => {
    if (!user?.mobile) return;
    try {
      const { data } = await api.get('/event-vote/results', { params: { mobile: user.mobile } });
      if (data.data && data.data.locked === false) setResults(data.data);
    } catch (_) { /* results are a bonus — ignore failures */ }
  }, [user]);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/event-vote');
      setState({ loading: false, ...data.data });
      if (data.data.hasVoted || data.data.myVote) loadResults();
    } catch (e) {
      setState((p) => ({ ...p, loading: false }));
      setErr(apiError(e));
    }
  }, [loadResults]);

  useEffect(() => { load(); }, [load]);

  const submit = async () => {
    setErr(''); setMsg('');
    if (!mode) { setErr('একটি তারিখ বেছে নিন অথবা নিজের তারিখ প্রস্তাব করুন'); return; }
    if (mode === 'custom' && !custom) { setErr('ক্যালেন্ডার থেকে আপনার প্রস্তাবিত তারিখটি বেছে নিন'); return; }
    const payload = mode === 'custom' ? { suggestedDate: custom } : { choice: mode };
    setBusy(true);
    try {
      const { data } = await api.post('/event-vote', payload);
      setMsg(data.message);
      load();
    } catch (e) {
      setErr(apiError(e));
    } finally {
      setBusy(false);
    }
  };

  if (state.loading) return <div className="grid place-items-center py-16"><Spinner /></div>;

  const voted = state.hasVoted || !!state.myVote;
  const hasOptions = state.options.length > 0;
  const myChoice = state.myVote?.choice || state.myVote?.suggestedDate || '';

  return (
    <Panel
      title="অনুষ্ঠানের তারিখ — আপনার ভোট 🗳️"
      action={voted ? <button onClick={loadResults} className="btn btn-md btn-ghost text-xs">↻ রিফ্রেশ</button> : null}
    >
      {voted ? (
        <div className="space-y-4">
          <Alert tone="forest">
            ✅ আপনার {state.myVote?.choice ? 'ভোট' : 'প্রস্তাবিত তারিখ'} গৃহীত হয়েছে:{' '}
            <strong>📅 {bnDate(myChoice)}</strong>। ভোট একবারই দেওয়া যায় — পরিবর্তন করা যায় না। ধন্যবাদ!
          </Alert>

          {results ? (
            <ResultBars options={results.options} total={results.totalVotes} myChoice={myChoice} />
          ) : state.myVote?.dateCount > 0 ? (
            <div className="flex items-center justify-center gap-2 rounded-2xl bg-forest-50 px-4 py-3 text-center text-sm font-semibold text-forest-700">
              📊 আপনার নির্বাচিত তারিখে এ পর্যন্ত মোট <span className="text-lg font-bold">{toBn(state.myVote.dateCount)}</span> জন ভোট দিয়েছেন
            </div>
          ) : null}
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-ink-muted">
            {hasOptions
              ? 'আয়োজক কমিটির প্রস্তাবিত তারিখগুলোর মধ্যে আপনার পছন্দেরটিতে ভোট দিন। কোনোটি পছন্দ না হলে ক্যালেন্ডার থেকে নিজের একটি তারিখ প্রস্তাব করুন। (একবারই দেওয়া যাবে, পরে বদলানো যাবে না)'
              : 'আয়োজক কমিটি এখনো তারিখ নির্ধারণ করেননি — তবে আপনি ক্যালেন্ডার থেকে আপনার পছন্দের একটি তারিখ প্রস্তাব করতে পারেন। (একবারই দেওয়া যাবে)'}
          </p>

          {msg && <Alert tone="forest">{msg}</Alert>}
          {err && <Alert tone="red">{err}</Alert>}

          <div className="space-y-3">
            {state.options.map((d) => (
              <label key={d} className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 p-4 transition ${mode === d ? 'border-forest-500 bg-forest-50' : 'border-hairline hover:border-forest-300'}`}>
                <input type="radio" name="dateVote" checked={mode === d} onChange={() => setMode(d)} className="accent-forest-600" />
                <span className="font-medium text-ink">📅 {bnDate(d)}</span>
              </label>
            ))}

            <label className={`flex cursor-pointer flex-wrap items-center gap-3 rounded-2xl border-2 p-4 transition ${mode === 'custom' ? 'border-gold-400 bg-gold-50' : 'border-hairline hover:border-gold-300'}`}>
              <input type="radio" name="dateVote" checked={mode === 'custom'} onChange={() => setMode('custom')} className="accent-forest-600" />
              <span className="font-medium text-ink">🗓️ আমার প্রস্তাবিত তারিখ (ক্যালেন্ডার থেকে বাছুন)</span>
              {mode === 'custom' && (
                <input
                  type="date"
                  className="field max-w-[220px] py-2 text-sm"
                  value={custom}
                  onChange={(e) => setCustom(e.target.value)}
                  autoFocus
                />
              )}
            </label>
            {mode === 'custom' && custom && (
              <p className="pl-1 text-sm font-medium text-gold-700">আপনি বেছেছেন: 📅 {bnDate(custom)}</p>
            )}
          </div>

          <button onClick={submit} disabled={busy} className="btn btn-lg btn-primary w-full sm:w-auto">
            {busy ? <Spinner className="border-white/40 border-t-white" /> : 'ভোট জমা দিন'}
          </button>
        </div>
      )}
    </Panel>
  );
}

// Live per-date result bars — shown to the member after they have voted.
function ResultBars({ options = [], total = 0, myChoice = '' }) {
  if (!options.length) return null;
  const maxCount = Math.max(1, ...options.map((o) => o.count));
  return (
    <div className="space-y-3">
      <p className="text-sm text-ink-muted">লাইভ ফলাফল — মোট <strong className="text-forest-700">{toBn(total)}</strong> ভোট</p>
      {options.map((o) => {
        const pct = total ? Math.round((o.count / total) * 100) : 0;
        const mine = o.date === myChoice;
        return (
          <div key={o.date}>
            <div className="mb-1 flex items-center justify-between text-sm">
              <span className={`font-medium ${mine ? 'text-forest-700' : 'text-ink'}`}>
                📅 {bnDate(o.date)} {mine && <span className="ml-1 rounded-full bg-forest-100 px-2 py-0.5 text-[11px] font-semibold text-forest-700">আপনার ভোট</span>}
              </span>
              <span className="font-semibold text-forest-700">{toBn(o.count)} · {toBn(pct)}%</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-forest-50">
              <div className={`h-full rounded-full transition-all duration-700 ease-expo ${mine ? 'bg-gold-500' : 'bg-forest-500'}`} style={{ width: `${(o.count / maxCount) * 100}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
