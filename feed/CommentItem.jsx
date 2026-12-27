'use client';

import Avatar from './Avatar';
import { bnRelativeTime, totalReactions, topReactionEmojis } from '@/lib/feedHelpers';
import { toBn } from '@/lib/format';

// Read-only comment bubble. Interactive reply/react controls arrive in Step 12.
export default function CommentItem({ comment }) {
  if (!comment) return null;
  if (comment.isDeleted) {
    return <p className="px-2 py-1 text-sm italic text-ink-faint">এই মন্তব্যটি সরিয়ে ফেলা হয়েছে</p>;
  }
  const author = comment.author || {};
  const reactions = totalReactions(comment.reactionCounts);

  return (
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
        <div className="mt-1 flex items-center gap-3 px-2 text-xs text-ink-muted">
          <span>{bnRelativeTime(comment.createdAt)}</span>
          {reactions > 0 && <span>{topReactionEmojis(comment.reactionCounts).join('')} {toBn(reactions)}</span>}
          {comment.counts?.replies > 0 && <span>{toBn(comment.counts.replies)} উত্তর</span>}
        </div>
      </div>
    </div>
  );
}
