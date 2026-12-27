'use client';

import { useState } from 'react';
import { Panel } from './Bits';
import { Spinner, Alert } from '../ui/Bits';
import api, { apiError } from '@/lib/api';

const REPORTS = [
  { type: 'registrations', label: 'রেজিস্ট্রেশন তালিকা', icon: '📋' },
  { type: 'members', label: 'সদস্য তালিকা', icon: '👥' },
  { type: 'votes', label: 'ভোটদাতাদের তালিকা', icon: '🗳️' },
  { type: 'expenses', label: 'ব্যয় বিবরণী', icon: '💸' },
  { type: 'donations', label: 'ডোনেশন তালিকা', icon: '🎁' },
  { type: 'sponsors', label: 'স্পন্সর তালিকা', icon: '🤝' },
];

export default function ReportsExport() {
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState('');

  const download = async (type) => {
    setBusy(type);
    setError('');
    try {
      const res = await api.get('/admin/reports/export', { params: { type }, responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${type}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(apiError(err));
    } finally {
      setBusy(null);
    }
  };

  return (
    <Panel title="রিপোর্ট এক্সপোর্ট (Excel/CSV)">
      {error && <div className="mb-4"><Alert tone="red">{error}</Alert></div>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {REPORTS.map((r) => (
          <button key={r.type} onClick={() => download(r.type)} disabled={busy === r.type}
            className="card card-hover flex items-center gap-4 p-5 text-left">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-forest-50 text-2xl">{r.icon}</span>
            <span className="flex-1 font-medium text-ink">{r.label}</span>
            {busy === r.type ? <Spinner /> : <span className="text-forest-600">⬇</span>}
          </button>
        ))}
      </div>
      <p className="mt-5 text-sm text-ink-muted">
        💡 PDF প্রতিবেদনের জন্য যেকোনো পেজে ব্রাউজারের প্রিন্ট (Ctrl+P) → “Save as PDF” ব্যবহার করুন।
      </p>
    </Panel>
  );
}
