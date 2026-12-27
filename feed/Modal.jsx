'use client';

import { useEffect } from 'react';

// Lightweight centered modal with backdrop. Closes on Esc / backdrop click.
export default function Modal({ open, onClose, title, children, maxWidth = 'max-w-lg' }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto p-4 sm:p-6">
      <button aria-label="বন্ধ" className="fixed inset-0 bg-forest-950/40 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative z-10 my-8 w-full ${maxWidth} animate-scale-in rounded-3xl border border-hairline bg-surface shadow-lift`}>
        {title && (
          <div className="flex items-center justify-between border-b border-hairline px-5 py-4">
            <h3 className="font-display text-lg font-bold text-ink">{title}</h3>
            <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-full text-ink-muted transition-colors hover:bg-canvas hover:text-ink" aria-label="বন্ধ">✕</button>
          </div>
        )}
        <div className="px-5 py-5">{children}</div>
      </div>
    </div>
  );
}
