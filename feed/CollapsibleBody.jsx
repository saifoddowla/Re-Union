'use client';

import { useEffect, useRef, useState } from 'react';

// Rich-text styling for post bodies — shared by the feed list and the detail page.
const BODY_CLASS =
  'feed-body text-[15px] leading-relaxed text-ink-soft [&_a]:text-forest-700 [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-forest-200 [&_blockquote]:pl-3 [&_blockquote]:text-ink-muted [&_li]:ml-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-2 [&_ul]:list-disc [&_ul]:pl-5';

// Collapsed preview height (~4–5 lines). Longer bodies clamp to this with a soft
// fade + "আরও দেখুন" toggle — Facebook-style, so several posts stay scannable on one
// screen instead of every post filling the viewport with its full text.
const COLLAPSED_MAX = 112; // px

// Facebook-style expandable post body. Short posts render in full; long posts show
// a clamped preview with a "See more"/"See less" toggle that expands inline (no
// navigation). Pass `expanded` (e.g. on the detail page) to always show everything.
export default function CollapsibleBody({ html, expanded: forceOpen = false }) {
  const ref = useRef(null);
  const [open, setOpen] = useState(false);
  const [overflowing, setOverflowing] = useState(false);

  useEffect(() => {
    if (forceOpen) return undefined;
    const el = ref.current;
    if (!el) return undefined;
    // scrollHeight reports the full content height even while max-height clips it,
    // so we can tell whether the post is long enough to need a "See more" toggle.
    const measure = () => setOverflowing(el.scrollHeight > COLLAPSED_MAX + 24);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el); // re-measure once late images/fonts settle
    return () => ro.disconnect();
  }, [html, forceOpen]);

  const collapsed = !forceOpen && overflowing && !open;

  return (
    <div className="px-5 pt-3">
      <div className="relative">
        <div
          ref={ref}
          className={BODY_CLASS}
          style={collapsed ? { maxHeight: COLLAPSED_MAX, overflow: 'hidden' } : undefined}
          // Server-sanitized HTML (sanitize-html on the backend) — safe to render.
          dangerouslySetInnerHTML={{ __html: html }}
        />
        {collapsed && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-surface to-transparent" />
        )}
      </div>
      {!forceOpen && overflowing && (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="mt-1.5 text-[15px] font-semibold text-ink-muted transition-colors hover:text-ink"
        >
          {open ? 'কম দেখুন' : 'আরও দেখুন'}
        </button>
      )}
    </div>
  );
}
