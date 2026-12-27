'use client';

import { useState } from 'react';
import Avatar from './Avatar';
import MediaGrid from './MediaGrid';
import VideoEmbed from './VideoEmbed';
import EngagementBar from './EngagementBar';
import Lightbox from './Lightbox';
import { bnRelativeTime, topReactionEmojis } from '@/lib/feedHelpers';
import useReaction from '@/lib/useReaction';
import { toBn } from '@/lib/format';

const STATUS_BANNER = {
  draft: { tone: 'bg-slate-50 text-slate-600 border-slate-200', text: 'খসড়া — এখনো জমা দেওয়া হয়নি' },
  pending: { tone: 'bg-gold-50 text-gold-700 border-gold-200', text: 'পর্যালোচনাধীন — অনুমোদনের অপেক্ষায়' },
  rejected: { tone: 'bg-red-50 text-red-700 border-red-200', text: 'অনুমোদিত হয়নি' },
  hidden: { tone: 'bg-slate-50 text-slate-600 border-slate-200', text: 'আড়াল করা হয়েছে' },
  removed: { tone: 'bg-red-50 text-red-700 border-red-200', text: 'সরিয়ে ফেলা হয়েছে' },
};

// Presentation + interactive engagement for a post. The reaction summary row and
// the action bar share one useReaction() instance so their counts never diverge.
export default function PostCard({ post, detail = false, menu = null, onComment }) {
  // Hooks must run unconditionally — call before any early return.
  const reaction = useReaction(post || { reactionCounts: {} }, 'Post');
  const [lightbox, setLightbox] = useState(null); // index of media being viewed
  if (!post) return null;
  const author = post.author || {};
  const reactions = reaction.total;
  const emojis = topReactionEmojis(reaction.rc);
  const banner = post.status && post.status !== 'approved' ? STATUS_BANNER[post.status] : null;

  return (
    <article className="card overflow-hidden">
      {/* Owner/mod-only status banner */}
      {banner && (
        <div className={`border-b px-5 py-2 text-xs font-medium ${banner.tone}`}>{banner.text}</div>
      )}

      {/* Header */}
      <header className="flex items-center gap-3 px-5 pt-5">
        <Avatar user={author} size={46} />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 truncate font-semibold text-ink">
            {author.name || 'সদস্য'}
            {author.batch ? <span className="text-xs font-normal text-ink-faint">· ব্যাচ {toBn(author.batch)}</span> : null}
          </p>
          <p className="flex items-center gap-1.5 text-xs text-ink-muted">
            <span>{bnRelativeTime(post.publishedAt || post.createdAt)}</span>
            {post.visibility === 'public' && <span title="সর্বজনীন">· 🌐</span>}
            {post.editedAt && <span>· সম্পাদিত</span>}
          </p>
        </div>
        {post.isPinned && (
          <span className="chip bg-gold-50 text-gold-700" title="পিন করা">📌 পিন</span>
        )}
        {menu}
      </header>

      {/* Body */}
      {post.bodyHtml && (
        <div
          className="feed-body px-5 pt-3 text-[15px] leading-relaxed text-ink-soft [&_a]:text-forest-700 [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-forest-200 [&_blockquote]:pl-3 [&_blockquote]:text-ink-muted [&_li]:ml-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-2 [&_ul]:list-disc [&_ul]:pl-5"
          // Server-sanitized HTML (sanitize-html on the backend) — safe to render.
          dangerouslySetInnerHTML={{ __html: post.bodyHtml }}
        />
      )}

      {/* Media & video */}
      {(post.media?.length || post.videoLinks?.length) ? (
        <div className="space-y-3 px-5 pt-3">
          {post.media?.length ? <MediaGrid media={post.media} onOpen={setLightbox} /> : null}
          {post.videoLinks?.length ? <VideoEmbed videos={post.videoLinks} /> : null}
        </div>
      ) : null}

      <Lightbox media={post.media || []} index={lightbox} onClose={() => setLightbox(null)} />

      {/* Summary row */}
      <div className="mt-4 flex items-center justify-between px-5 pb-1 text-sm text-ink-muted">
        <span className="flex items-center gap-1.5">
          {reactions > 0 ? (
            <>
              <span className="text-base leading-none">{emojis.join('')}</span>
              <span>{toBn(reactions)}</span>
            </>
          ) : (
            <span className="text-ink-faint">প্রথম প্রতিক্রিয়া জানান</span>
          )}
        </span>
        <span className="flex items-center gap-3">
          {post.counts?.comments > 0 && <span>{toBn(post.counts.comments)} মন্তব্য</span>}
          {post.counts?.uniqueViews > 0 && <span>{toBn(post.counts.uniqueViews)} বার দেখা</span>}
        </span>
      </div>

      {/* Interactive action bar — shares reaction state with the summary above */}
      <div className="mt-1 border-t border-hairline px-2 py-1">
        <EngagementBar target={post} reaction={reaction} onComment={onComment} />
      </div>
    </article>
  );
}
