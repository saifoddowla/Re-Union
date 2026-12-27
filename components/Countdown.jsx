'use client';

import { useEffect, useState } from 'react';
import { toBn } from '@/lib/format';

function diff(target) {
  const total = Math.max(0, new Date(target).getTime() - Date.now());
  return {
    days: Math.floor(total / 86400000),
    hours: Math.floor((total / 3600000) % 24),
    minutes: Math.floor((total / 60000) % 60),
    seconds: Math.floor((total / 1000) % 60),
    done: total === 0,
  };
}

// Live event countdown. `dark` styles it for the green hero.
export default function Countdown({ target = '2026-11-27T10:00:00+06:00', dark = true }) {
  const [t, setT] = useState(() => diff(target));
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const id = setInterval(() => setT(diff(target)), 1000);
    return () => clearInterval(id);
  }, [target]);

  const units = [
    { v: t.days, l: 'দিন' },
    { v: t.hours, l: 'ঘন্টা' },
    { v: t.minutes, l: 'মিনিট' },
    { v: t.seconds, l: 'সেকেন্ড' },
  ];

  return (
    <div className="grid grid-cols-4 gap-2.5 sm:gap-4">
      {units.map((u, i) => (
        <div
          key={u.l}
          className={`relative overflow-hidden rounded-2xl px-2 py-4 text-center sm:py-5 ${
            dark ? 'bg-white/[0.08] ring-1 ring-white/15 backdrop-blur-md' : 'card'
          }`}
        >
          <div
            className={`font-display text-2xl font-bold tabular-nums sm:text-4xl ${dark ? 'text-white' : 'text-forest-700'}`}
            suppressHydrationWarning
          >
            {mounted ? toBn(String(u.v).padStart(2, '0')) : '০০'}
          </div>
          <div className={`mt-1 text-[11px] font-medium sm:text-xs ${dark ? 'text-gold-200/90' : 'text-ink-muted'}`}>
            {u.l}
          </div>
          {i < 3 && (
            <span className={`pointer-events-none absolute -right-1 top-1/2 hidden -translate-y-1/2 text-xl font-bold sm:block ${dark ? 'text-white/30' : 'text-forest-300'}`}>
              :
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
