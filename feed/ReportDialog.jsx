'use client';

import { useState } from 'react';
import Modal from './Modal';
import { Spinner, Alert } from '@/components/ui/Bits';
import { REPORT_REASONS } from '@/lib/feedHelpers';
import api, { apiError } from '@/lib/api';

// Report a Post or Comment. Closes on success after a short thank-you.
export default function ReportDialog({ targetType, targetId, onClose }) {
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [done, setDone] = useState('');

  const submit = async () => {
    if (!reason || busy) return;
    setBusy(true);
    setErr('');
    try {
      const { data } = await api.post('/feed/reports', { targetType, targetId, reason, details });
      setDone(data.message || 'রিপোর্টের জন্য ধন্যবাদ।');
      setTimeout(onClose, 1500);
    } catch (e) {
      setErr(apiError(e));
      setBusy(false);
    }
  };

  return (
    <Modal open onClose={onClose} title="রিপোর্ট করুন" maxWidth="max-w-md">
      {done ? (
        <Alert tone="forest">{done}</Alert>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-ink-muted">কেন রিপোর্ট করছেন?</p>
          <div className="space-y-1.5">
            {REPORT_REASONS.map((r) => (
              <label key={r.key} className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-2.5 text-sm transition-colors ${reason === r.key ? 'border-forest-300 bg-forest-50 text-forest-800' : 'border-hairline hover:bg-canvas'}`}>
                <input type="radio" name="reason" value={r.key} checked={reason === r.key} onChange={() => setReason(r.key)} className="accent-forest-600" />
                {r.label}
              </label>
            ))}
          </div>
          <textarea
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            rows={3}
            maxLength={2000}
            placeholder="বিস্তারিত (ঐচ্ছিক)"
            className="field min-h-[70px] resize-y text-sm"
          />
          {err && <Alert tone="red">{err}</Alert>}
          <div className="flex justify-end gap-2">
            <button onClick={onClose} className="btn btn-md btn-ghost">বাতিল</button>
            <button onClick={submit} disabled={!reason || busy} className="btn btn-md btn-primary">
              {busy ? <Spinner className="border-white/40 border-t-white" /> : 'রিপোর্ট পাঠান'}
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
