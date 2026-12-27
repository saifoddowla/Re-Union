'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import SiteShell from '@/components/SiteShell';
import PageHero from '@/components/ui/PageHero';
import ReceiptSlip from '@/components/registration/ReceiptSlip';
import { Alert, Spinner, StatusBadge } from '@/components/ui/Bits';
import api, { apiError } from '@/lib/api';
import { toBn, bnDate } from '@/lib/format';
import '../paper-form.css';

function StatusInner() {
  const params = useSearchParams();
  const [mobile, setMobile] = useState(params.get('mobile') || '');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const check = async (m) => {
    if (!m) return;
    setError('');
    setResult(null);
    setLoading(true);
    try {
      const { data } = await api.get('/registrations/status', { params: { mobile: m } });
      setResult(data.data);
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (params.get('mobile')) check(params.get('mobile'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const approved = result && result.status === 'approved';

  return (
    <div className="container-narrow py-14">
      <div className="pmf-hide-print">
        <div className="card p-7">
          <label className="field-label">মোবাইল নম্বর দিন</label>
          <div className="flex gap-2">
            <input className="field" value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="01XXXXXXXXX" inputMode="numeric" />
            <button onClick={() => check(mobile)} disabled={loading} className="btn btn-md btn-primary shrink-0">
              {loading ? <Spinner className="border-white/40 border-t-white" /> : 'খুঁজুন'}
            </button>
          </div>
        </div>

        {error && <div className="mt-5"><Alert tone="red">{error}</Alert></div>}

        {result && (
          <div className="card mt-5 p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
              <div>
                <h3 className="font-display text-xl font-bold text-ink">{result.name}</h3>
                <p className="text-sm text-ink-muted">ব্যাচ: {toBn(result.batch)} · জমা: {bnDate(result.submittedAt)}</p>
              </div>
              <StatusBadge status={result.status} />
            </div>
            <dl className="mt-4 grid gap-4 sm:grid-cols-3">
              <Row label="রেজিস্ট্রেশন" node={<StatusBadge status={result.status} />} />
              <Row label="পেমেন্ট" node={<StatusBadge status={result.paymentStatus} />} />
              <Row label="সদস্য আইডি" node={<span className="font-mono font-semibold text-forest-700">{result.memberId || '—'}</span>} />
            </dl>
            {approved ? (
              <Alert tone="forest"><strong>অভিনন্দন!</strong> আপনার রেজিস্ট্রেশন অনুমোদিত। নিচে আপনার রশিদ (কার্ড) — ডাউনলোড/প্রিন্ট করে অনুষ্ঠানের দিন জমা দিয়ে টি-শার্ট ও কুপন সংগ্রহ করুন।</Alert>
            ) : result ? (
              <Alert tone="gold">পেমেন্ট যাচাই ও অনুমোদনের <strong>পরে</strong> এখান থেকেই আপনার রশিদ (কার্ড) ডাউনলোড করতে পারবেন।</Alert>
            ) : null}
          </div>
        )}
      </div>

      {/* Receipt card — ONLY after approval (payment complete).
          ReceiptSlip provides separate PDF-download & Print buttons, both
          rendering the card pixel-identical to the on-screen version. */}
      {approved && (
        <div className="mt-6">
          <ReceiptSlip data={result} />
        </div>
      )}
    </div>
  );
}

function Row({ label, node }) {
  return (
    <div className="rounded-2xl bg-canvas/60 p-4">
      <dt className="text-xs text-ink-muted">{label}</dt>
      <dd className="mt-1.5">{node}</dd>
    </div>
  );
}

export default function StatusPage() {
  return (
    <SiteShell>
      <div className="pmf-hide-print">
        <PageHero eyebrow="রেজিস্ট্রেশন" title="রেজিস্ট্রেশন স্ট্যাটাস" subtitle="আপনার মোবাইল নম্বর দিয়ে রেজিস্ট্রেশন ও পেমেন্টের অবস্থা যাচাই করুন।" />
      </div>
      <Suspense fallback={<div className="py-20 text-center"><Spinner /></div>}>
        <StatusInner />
      </Suspense>
    </SiteShell>
  );
}
