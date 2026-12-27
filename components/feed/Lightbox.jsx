'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { toBn } from '@/lib/format';

// Full-screen image viewer for post media. Open by passing a numeric `index`
// (null = closed). Keyboard: Esc close, ←/→ navigate. Backdrop click closes.
// Rendered through a portal into <body> so `fixed` covers the real viewport even
// when a PostCard sits inside a transformed ancestor (the Reveal animation).
export default function Lightbox({ media = [], index, onClose }) {
  const [i, setI] = useState(index || 0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => { setI(index || 0); }, [index]);

  useEffect(() => {
    if (index == null) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') setI((p) => Math.min(p + 1, media.length - 1));
      else if (e.key === 'ArrowLeft') setI((p) => Math.max(p - 1, 0));
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [index, media.length, onClose]);

  if (index == null || !media.length || !mounted) return null;
  const cur = media[Math.min(i, media.length - 1)];
  const stop = (e) => e.stopPropagation();

  return createPortal(
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-forest-950/90 p-4 backdrop-blur-sm" onClick={onClose}>
      <button onClick={onClose} aria-label="বন্ধ" className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-xl text-white hover:bg-white/20">✕</button>
      {media.length > 1 && (
        <span className="absolute left-4 top-5 rounded-full bg-white/10 px-3 py-1 text-sm text-white">{toBn(i + 1)} / {toBn(media.length)}</span>
      )}
      {i > 0 && (
        <button onClick={(e) => { stop(e); setI((p) => p - 1); }} aria-label="আগের" className="absolute left-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-3xl text-white hover:bg-white/20">‹</button>
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={cur.url} alt="" onClick={stop} className="max-h-[90vh] max-w-[92vw] rounded-2xl object-contain shadow-lift" />
      {i < media.length - 1 && (
        <button onClick={(e) => { stop(e); setI((p) => p + 1); }} aria-label="পরের" className="absolute right-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-3xl text-white hover:bg-white/20">›</button>
      )}
    </div>,
    document.body,
  );
}
