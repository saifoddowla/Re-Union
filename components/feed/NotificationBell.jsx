'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import useNotifications from '@/lib/useNotifications';
import { bnRelativeTime } from '@/lib/feedHelpers';
import { toBn } from '@/lib/format';

// Derive where a notification should take the user.
const hrefFor = (n) => {
  if (n.type && n.type.startsWith('report')) return '/moderator';
  if (n.post) return `/feed/${n.post}`;
  return '/feed';
};

const ICON = {
  comment: '💬', reply: '↩️', reaction_post: '❤️', reaction_comment: '❤️',
  post_approved: '✅', post_rejected: '🚫', post_hidden: '🙈', post_removed: '🗑️',
  comment_hidden: '🙈', comment_removed: '🗑️', report: '🚩',
};

export default function NotificationBell({ overlay = false }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { unread, items, listLoaded, loadList, markRead, markAllRead } = useNotifications({ enabled: true });

  useEffect(() => {
    const onDoc = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (next) loadList();
  };

  const onItem = (n) => {
    setOpen(false);
    if (!n.isRead) markRead(n._id);
    router.push(hrefFor(n));
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={toggle}
        aria-label="নোটিফিকেশন"
        className={`relative grid h-10 w-10 place-items-center rounded-full border backdrop-blur transition-colors ${
          overlay ? 'border-white/25 bg-white/10 text-white hover:bg-white/20' : 'border-hairline bg-white/70 text-forest-700 hover:bg-white'
        }`}
      >
        <span className="text-lg leading-none">🔔</span>
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 grid min-w-[18px] place-items-center rounded-full bg-gold-400 px-1 text-[10px] font-bold text-forest-900 ring-2 ring-canvas">
            {unread > 99 ? '৯৯+' : toBn(unread)}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 z-50 w-[340px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-3xl border border-hairline bg-surface shadow-lift">
          <div className="flex items-center justify-between border-b border-hairline px-4 py-3">
            <h3 className="font-display font-bold text-ink">নোটিফিকেশন</h3>
            {unread > 0 && (
              <button onClick={markAllRead} className="text-xs font-semibold text-forest-700 hover:underline">সব পঠিত</button>
            )}
          </div>

          <div className="max-h-[70vh] overflow-y-auto">
            {!listLoaded ? (
              <div className="px-4 py-10 text-center text-sm text-ink-muted">লোড হচ্ছে…</div>
            ) : items.length === 0 ? (
              <div className="px-4 py-12 text-center">
                <div className="text-3xl opacity-70">🔔</div>
                <p className="mt-2 text-sm text-ink-muted">কোনো নোটিফিকেশন নেই</p>
              </div>
            ) : (
              items.map((n) => (
                <button
                  key={n._id}
                  onClick={() => onItem(n)}
                  className={`flex w-full items-start gap-3 border-b border-hairline/70 px-4 py-3 text-left transition-colors hover:bg-canvas ${n.isRead ? '' : 'bg-forest-50/50'}`}
                >
                  <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-canvas text-base">
                    {ICON[n.type] || '🔔'}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm leading-snug text-ink-soft">{n.messageBn}</span>
                    <span className="mt-0.5 block text-xs text-ink-faint">{bnRelativeTime(n.createdAt)}</span>
                  </span>
                  {!n.isRead && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-gold-400" />}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
