'use client';

import { useEffect, useRef, useState } from 'react';
import { bnNumber, bnTakaCompact } from '@/lib/format';

// Animated number that counts up when scrolled into view.
// format: 'number' | 'takaCompact' | custom fn
export default function CountUp({ value = 0, duration = 1400, format = 'number' }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true;
        const start = performance.now();
        const tick = (now) => {
          const p = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
          setDisplay(Math.round(eased * value));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    }, { threshold: 0.4 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [value, duration]);

  const fmt =
    typeof format === 'function'
      ? format
      : format === 'takaCompact'
        ? bnTakaCompact
        : bnNumber;

  return <span ref={ref}>{fmt(display)}</span>;
}
