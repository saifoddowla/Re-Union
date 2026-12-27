'use client';

import { useState } from 'react';
import Avatar from './Avatar';
import { ReactionPopover } from './EngagementBar';
import CommentComposer from './CommentComposer';
import ReportDialog from './ReportDialog';
import { bnRelativeTime, REACTION_MAP } from '@/lib/feedHelpers';
import { toBn } from '@/lib/format';
import { useAuth } from '@/lib/auth';
import useReaction from '@/lib/useReaction';
import api from '@/lib/api';

// A single comment with live react / reply / load-replies. Recurses for replies,
// with the visual indent capped (the API allows depth 3).
export default function InteractiveComment({ comment: initial, postId, depth = 0 }) {
  const { user } = useAuth();
  const [comment, setComment] = useState(initial);
  const [replying, setReplying] = useState(false);
  const [replies, setReplies] = useState([]);
  const [repliesLoaded, setRepliesLoaded] = useState(false);
  const [showReplies, setShowReplies] = useState(false);
  const [nextCursor, setNextCursor] = useState(null);
  const [reporting, setReporting] = useState(false);
  const [removed, setRemoved] = useState(false);

  const MAX_DEPTH = 3;
  const author = comment.author || {};
  const isOwner = user && author._id && String(author._id) === String(user._id);
  const canReply = depth < MAX_DEPTH; // backend rejects replies past depth 3
  const indent = depth > 0 ? 'ml-6 sm:ml-11' : '';
  const { myReaction, total, react } = useReaction(comment, 'Comment');
  const current = myReaction ? REACTION_MAP[myReaction] : null;

  if (removed || comment.isDeleted) {
    return <p className={`px-2 py-1 text-sm italic text-ink-faint ${indent}`}>এই মন্তব্যটি সরিয়ে ফেলা হয়েছে</p>;
  }

  const loadReplies = async (cursor) => {
    try {
      const { data } = await api.get(`/feed/comments/${comment._id}/replies`, { params: { limit: 20, cursor } });
      setReplies((p) => (cursor ? [...p, ...(data.data.replies || [])] : data.data.replies || []));
      setNextCursor(data.data.nextCursor);
      setRepliesLoaded(true);
      setShowReplies(true);
    } catch (_) { /* ignore */ }
  };

  const onReplyDone = (newReply) => {
    setReplies((p) => [...p, newReply]);
    setRepliesLoaded(true);
    setShowReplies(true);
    setComment((c) => ({ ...c, counts: { ...c.counts, replies: (c.counts?.replies || 0) + 1 } }));
    setReplying(false);
  };

  const remove = async () => {
    // eslint-disable-next-line no-alert
    if (!window.confirm('মন্তব্যটি মুছে ফেলবেন?')) return;
    try { await api.delete(`/feed/comments/${comment._id}`); setRemoved(true); } catch (_) { /* ignore */ }
  };

  const replyCount = comment.counts?.replies || 0;

  return (
    <div className={indent}>
      <div className="flex gap-2.5">
        <Avatar user={author} size={36} />
        <div className="min-w-0 flex-1">
          <div className="inline-block rounded-2xl rounded-tl-sm bg-canvas px-3.5 py-2">
            <p className="text-sm font-semibold text-ink">
              {author.name || 'সদস্য'}
              {author.batch ? <span className="ml-1.5 text-[11px] font-normal text-ink-faint">ব্যাচ {toBn(author.batch)}</span> : null}
            </p>
            <div
              className="feed-body text-[14px] leading-relaxed text-ink-soft [&_a]:text-forest-700 [&_a]:underline [&_p]:mb-1"
              dangerouslySetInnerHTML={{ __html: comment.bodyHtml }}
            />
          </div>

          {/* Meta + inline actions */}
          <div className="mt-1 flex flex-wrap items-center gap-3 px-2 text-xs text-ink-muted">
            <span>{bnRelativeTime(comment.createdAt)}</span>
            {user ? (
              <>
                <ReactionPopover onPick={react}>
                  <button onClick={() => react(myReaction || 'like')} className={`font-semibold ${current ? 'text-forest-700' : 'hover:text-forest-700'}`}>
                    {current ? `${current.emoji} ${current.label}` : 'প্রতিক্রিয়া'}
                    {total > 0 && <span className="ml-1 text-ink-faint">{toBn(total)}</span>}
                  </button>
                </ReactionPopover>
                {canReply && <button onClick={() => setReplying((v) => !v)} className="font-semibold hover:text-forest-700">উত্তর</button>}
                {isOwner ? (
                  <button onClick={remove} className="hover:text-red-600">মুছুন</button>
                ) : (
                  <button onClick={() => setReporting(true)} className="hover:text-red-600">রিপোর্ট</button>
                )}
              </>
            ) : (
              total > 0 && <span>{toBn(total)} প্রতিক্রিয়া</span>
            )}
          </div>

          {replying && (
            <div className="mt-2">
              <CommentComposer postId={postId} parent={comment._id} autoFocus onDone={onReplyDone} onCancel={() => setReplying(false)} placeholder="উত্তর লিখুন…" />
            </div>
          )}

          {/* Replies */}
          {replyCount > 0 && !showReplies && (
            <button onClick={repliesLoaded ? () => setShowReplies(true) : () => loadReplies()} className="mt-2 px-2 text-xs font-semibold text-forest-700 hover:underline">
              {toBn(replyCount)} টি উত্তর দেখুন
            </button>
          )}
          {showReplies && (
            <div className="mt-3 space-y-3">
              {replies.map((r) => <InteractiveComment key={r._id} comment={r} postId={postId} depth={depth + 1} />)}
              <div className="flex gap-3 px-2 text-xs font-semibold">
                {nextCursor && <button onClick={() => loadReplies(nextCursor)} className="text-forest-700 hover:underline">আরও উত্তর</button>}
                <button onClick={() => setShowReplies(false)} className="text-ink-muted hover:underline">উত্তর লুকান</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {reporting && <ReportDialog targetType="Comment" targetId={comment._id} onClose={() => setReporting(false)} />}
    </div>
  );
}
