'use client';

import { useState, useEffect } from 'react';
import Section from '../ui/Section';
import Reveal from '../ui/Reveal';
import useFetch from '@/lib/useFetch';

// Leadership messages (বাণী) — headmaster, president (সভাপতি), vice-president, etc.
// Clean, uniform cards showing a short preview; clicking opens the full message in
// a refined modal. Fully dynamic (managed from admin + moderator "বাণী" tab).
export default function LeaderMessages() {
  const { data } = useFetch('/leader-messages');
  const messages = (data || []).filter((m) => m && (m.message || m.name));
  const [open, setOpen] = useState(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!messages.length) return null;

  const cols =
    messages.length === 1 ? 'mx-auto max-w-xl'
    : messages.length === 2 ? 'mx-auto max-w-4xl sm:grid-cols-2'
    : 'md:grid-cols-2 lg:grid-cols-3';

  const Avatar = ({ m, size }) => (
    <span className={`grid ${size} shrink-0 place-items-center overflow-hidden rounded-full bg-forest-50 ring-1 ring-hairline`}>
      {m.photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={m.photo} alt={m.name} className="h-full w-full object-cover" />
      ) : <span className="text-xl text-forest-300">👤</span>}
    </span>
  );

  return (
    <Section eyebrow="বাণী" title="প্রধান শিক্ষক ও নেতৃবৃন্দের বাণী" center className="bg-white">
      <div className={`grid gap-6 ${cols}`}>
        {messages.map((m, i) => (
          <Reveal key={m._id || i} delay={(i % 3) * 80}>
            <button
              type="button"
              onClick={() => setOpen(m)}
              className="group flex h-full w-full flex-col rounded-3xl border border-hairline bg-white p-6 text-left shadow-soft transition-all duration-300 ease-expo hover:-translate-y-1 hover:border-forest-200 hover:shadow-lift sm:p-7"
            >
              <span className="font-display text-4xl leading-none text-forest-300" aria-hidden>“</span>
              <p
                className="mt-2 flex-1 text-[15px] leading-relaxed text-ink-soft"
                style={{ display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 4, overflow: 'hidden' }}
              >
                {m.message}
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-forest-600">
                বিস্তারিত পড়ুন
                <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
              </span>
              <span className="mt-5 flex items-center gap-3 border-t border-hairline pt-4">
                <Avatar m={m} size="h-12 w-12 text-xl" />
                <span className="min-w-0">
                  <span className="block truncate font-display font-bold text-ink">{m.name || '—'}</span>
                  {m.designation && <span className="block truncate text-xs text-ink-muted">{m.designation}</span>}
                </span>
              </span>
            </button>
          </Reveal>
        ))}
      </div>

      {/* Full-message modal */}
      {open && (
        <div
          className="fixed inset-0 z-[70] grid place-items-center bg-forest-950/50 p-4 backdrop-blur-sm animate-fade-in"
          onClick={() => setOpen(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="relative max-h-[86vh] w-full max-w-2xl overflow-y-auto rounded-[1.75rem] bg-white p-7 text-left shadow-lift animate-scale-in sm:p-10"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setOpen(null)}
              className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-canvas text-xl text-ink-muted transition-colors hover:bg-hairline hover:text-ink"
              aria-label="বন্ধ করুন"
            >
              ×
            </button>
            <div className="flex items-center gap-4 pr-8">
              <Avatar m={open} size="h-16 w-16 text-2xl" />
              <div className="min-w-0">
                <h3 className="font-display text-xl font-bold text-forest-700">{open.name || '—'}</h3>
                {open.designation && <p className="text-sm text-ink-muted">{open.designation}</p>}
              </div>
            </div>
            <div className="mt-6 border-t border-hairline pt-6">
              <span className="font-display text-5xl leading-[0.2] text-forest-300" aria-hidden>“</span>
              <p className="mt-3 whitespace-pre-line text-[16px] leading-[1.9] text-ink-soft">{open.message}</p>
            </div>
          </div>
        </div>
      )}
    </Section>
  );
}
