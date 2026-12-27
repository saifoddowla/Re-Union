'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import CommentComposer from './CommentComposer';
import InteractiveComment from './InteractiveComment';
import { Spinner } from '@/components/ui/Bits';
import { toBn } from '@/lib/format';
import { useAuth } from '@/lib/auth';
import api from '@/lib/api';

// Full interactive comment section for a post detail page.
// onCountChange(newTotal) lets the page keep PostCard/EngagementBar counts in sync.
export default function CommentThread({ post, onCountChange }) {
  const postId = post._id;
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [nextCursor, setNextCursor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [more, setMore] = useState(false);
  const [count, setCount] = useState(post.counts?.comments || 0);

  const load = useCallback(async (cursor) => {
    try {
      const { data } = await api.get(`/feed/posts/${postId}/comments`, { params: { cursor, limit: 20 } });
      setComments((prev) => (cursor ? [...prev, ...data.data.comments] : data.data.comments));
      setNextCursor(data.data.nextCursor);
    } catch (_) { /* ignore */ } finally {
      setLoading(false);
      setMore(false);
    }
  }, [postId]);

  useEffect(() => { load(); }, [load]);

  const onNew = (comment) => {
    setComments((p) => [comment, ...p]);
    setCount((c) => { const n = c + 1; onCountChange?.(n); return n; });
  };

  return (
    <section className="card p-5">
      <h2 className="mb-4 font-display text-lg font-bold text-ink">
        মন্তব্য {count ? `(${toBn(count)})` : ''}
      </h2>

      {user ? (
        <CommentComposer postId={postId} onDone={onNew} placeholder="আপনার মন্তব্য লিখুন…" />
      ) : (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-hairline bg-canvas/60 px-4 py-3">
          <p className="text-sm text-ink-muted">মন্তব্য করতে লগইন করুন।</p>
          <Link href="/login" className="btn btn-md btn-primary shrink-0">লগইন</Link>
        </div>
      )}

      <div className="mt-6 space-y-5">
        {loading ? (
          <div className="grid place-items-center py-8"><Spinner /></div>
        ) : comments.length === 0 ? (
          <p className="py-6 text-center text-sm text-ink-muted">প্রথম মন্তব্যটি আপনিই করুন।</p>
        ) : (
          comments.map((c) => <InteractiveComment key={c._id} comment={c} postId={postId} />)
        )}

        {nextCursor && (
          <div className="text-center">
            <button onClick={() => { setMore(true); load(nextCursor); }} disabled={more} className="btn btn-md btn-ghost">
              {more ? <Spinner /> : 'আরও মন্তব্য'}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
