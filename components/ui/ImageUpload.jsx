'use client';

import { useRef, useState } from 'react';
import { Spinner } from './Bits';
import api, { apiError } from '@/lib/api';

// Reusable authenticated image uploader. Uploads to /api/uploads and returns the
// stored URL via onChange(url). Shows a live preview.
export default function ImageUpload({ value, onChange, label = 'ছবি আপলোড করুন', shape = 'square', className = '' }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const pick = () => inputRef.current?.click();

  const handle = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('image', file);
      const { data } = await api.post('/uploads', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      onChange(data.data.url);
    } catch (err) {
      setError(apiError(err));
    } finally {
      setBusy(false);
    }
  };

  const rounded = shape === 'circle' ? 'rounded-full' : 'rounded-2xl';

  return (
    <div className={className}>
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={pick}
          className={`group relative grid h-20 w-20 shrink-0 place-items-center overflow-hidden border-2 border-dashed border-hairline bg-canvas/60 transition-colors hover:border-forest-300 ${rounded}`}
        >
          {busy ? (
            <Spinner />
          ) : value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="preview" className="h-full w-full object-cover" />
          ) : (
            <span className="text-2xl text-ink-faint">⬆️</span>
          )}
        </button>
        <div className="min-w-0">
          <button type="button" onClick={pick} className="btn btn-md btn-ghost">{value ? 'পরিবর্তন' : label}</button>
          {value && (
            <button type="button" onClick={() => onChange('')} className="ml-2 text-xs text-red-500 hover:underline">সরান</button>
          )}
          <p className="mt-1.5 text-xs text-ink-muted">JPG, PNG, WEBP · সর্বোচ্চ ৫MB</p>
          {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
        </div>
      </div>
      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handle} />
    </div>
  );
}
