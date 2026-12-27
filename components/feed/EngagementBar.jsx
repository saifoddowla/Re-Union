'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { REACTIONS, REACTION_MAP } from '@/lib/feedHelpers';
import { toBn } from '@/lib/format';
import useReaction from '@/lib/useReaction';
import { useAuth } from '@/lib/auth';

// Hoverable 7-emoji picker. `children` is the trigger button.
export function ReactionPopover({ onPick, children }) {
  const [open, setOpen] = useState(false);
  const timer = useRef(null);
  const show = () => { clearTimeout(timer.current); setOpen(true); };
  const hide = () => { timer.current = setTimeout(() => setOpen(false), 250); };
  return (
    <div className="relative" onMouseEnter={show} onMouseLeave={hide}>
      {open && (
        <div className="absolute bottom-full left-0 z-20 mb-2 flex gap-1 rounded-full border border-hairline bg-surface p-1.5 shadow-lift" onMouseEnter={show} onMouseLeave={hide}>
          {REACTIONS.map((r) => (
            <button key={r.key} onClick={() => { setOpen(false); onPick(r.key); }} title={r.label}
              className="grid h-9 w-9 place-items-center rounded-full text-xl transition-transform duration-150 hover:scale-125">
              {r.emoji}
            </button>
          ))}
        </div>
      )}
      {children}
    </div>
  );
}

// Full engagement row for a Post: react (with picker) + comment + share.
// `reaction` is a shared useReaction() instance (so PostCard's summary and this
// bar never disagree). Falls back to its own instance if not provided.
export default function EngagementBar({ target, onComment, reaction }) {
  const own = useReaction(target, 'Post');
  const { myReaction, total, react } = reaction || own;
  const { user } = useAuth();
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const current = myReaction ? REACTION_MAP[myReaction] : null;

  // Reads are public; engaging requires login.
  const doReact = (type) => { if (!user) { router.push('/login'); return; } react(type); };

  const share = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/feed/${target._id}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch (_) { /* clipboard blocked */ }
  };

  const btn = 'flex flex-1 items-center justify-center gap-1.5 rounded-2xl px-3 py-2 text-sm font-semibold transition-colors';

  return (
    <div className="flex items-stretch gap-1">
      <ReactionPopover onPick={doReact}>
        <button onClick={() => doReact(myReaction || 'like')} className={`${btn} w-full ${current ? 'text-forest-700' : 'text-ink-muted hover:bg-canvas'}`}>
          <span className="text-base leading-none">{current ? current.emoji : '👍'}</span>
          <span>{current ? current.label : 'প্রতিক্রিয়া'}</span>
          {total > 0 && <span className="text-xs text-ink-faint">{toBn(total)}</span>}
        </button>
      </ReactionPopover>

      <button onClick={onComment} className={`${btn} text-ink-muted hover:bg-canvas`}>
        💬 <span>মন্তব্য</span>
        {target.counts?.comments > 0 && <span className="text-xs text-ink-faint">{toBn(target.counts.comments)}</span>}
      </button>

      <button onClick={share} className={`${btn} text-ink-muted hover:bg-canvas`}>
        {copied ? <span className="text-forest-700">✓ কপি হয়েছে</span> : <>🔗 <span>শেয়ার</span></>}
      </button>
    </div>
  );
}
