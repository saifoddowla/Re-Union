'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import SiteShell from '@/components/SiteShell';
import PostCard from '@/components/feed/PostCard';
import Composer from '@/components/feed/Composer';
import PostMenu from '@/components/feed/PostMenu';
import { Spinner, EmptyState } from '@/components/ui/Bits';
import Reveal from '@/components/ui/Reveal';
import { useAuth } from '@/lib/auth';
import { useSettings } from '@/lib/settings';
import api, { apiError } from '@/lib/api';

export default function FeedPage() {
  const { user, loading: authLoading } = useAuth();
  const { settings, loaded: settingsLoaded } = useSettings();
  const [st, setSt] = useState({ pinned: [], posts: [], nextCursor: null, loading: true, error: '', more: false });

  const load = useCallback(async (cursor) => {
    try {
      const { data } = await api.get('/feed/posts', { params: { cursor, limit: 10 } });
      setSt((p) => ({
        ...p,
        pinned: cursor ? p.pinned : data.data.pinned || [],
        posts: cursor ? [...p.posts, ...data.data.posts] : data.data.posts,
        nextCursor: data.data.nextCursor,
        loading: false,
        more: false,
        error: '',
      }));
    } catch (err) {
      setSt((p) => ({ ...p, loading: false, more: false, error: apiError(err) }));
    }
  }, []);

  useEffect(() => {
    // Approved posts are public — load for everyone once auth state is known
    // (so a member's request carries their token for personalization).
    if (authLoading) return;
    load();
  }, [authLoading, user, load]);

  const loadMore = () => {
    setSt((p) => ({ ...p, more: true }));
    load(st.nextCursor);
  };

  // Remove a post from the visible feed (deleted, or edited → back to review).
  const dropPost = (id) =>
    setSt((p) => ({ ...p, pinned: p.pinned.filter((x) => x._id !== id), posts: p.posts.filter((x) => x._id !== id) }));

  return (
    <SiteShell>
      <div className="min-h-screen pt-24 pb-20">
        {/* Header */}
        <header className="container-px mb-8 text-center">
          <Reveal>
            <p className="eyebrow justify-center">সদস্যদের আঙিনা</p>
            <h1 className="mt-2 font-display text-4xl font-bold text-ink sm:text-5xl">আড্ডা</h1>
            <p className="mx-auto mt-3 max-w-lg text-ink-muted">
              স্মৃতি, ছবি আর মনের কথা — বন্ধুদের সাথে ভাগ করে নিন।
            </p>
          </Reveal>
        </header>

        <div className="mx-auto w-full max-w-[680px] px-3 sm:px-4 lg:max-w-[800px]">
          <FeedBody
            authLoading={authLoading}
            user={user}
            settingsLoaded={settingsLoaded}
            featureFeed={settings.featureFeed}
            st={st}
            onLoadMore={loadMore}
            onDropPost={dropPost}
          />
        </div>
      </div>
    </SiteShell>
  );
}

function FeedBody({ authLoading, user, settingsLoaded, featureFeed, st, onLoadMore, onDropPost }) {
  const router = useRouter();
  // Feature turned off (or not yet known but settings say off) → coming soon.
  if (settingsLoaded && featureFeed === false) {
    return <EmptyState icon="🌱" title="আড্ডা শীঘ্রই আসছে" subtitle="সদস্যদের কমিউনিটি ফিড খুব শিগগিরই চালু হবে।" />;
  }
  if (authLoading || st.loading) return <div className="grid place-items-center py-20"><Spinner /></div>;
  if (st.error) return <EmptyState icon="⚠️" title="ফিড লোড করা যায়নি" subtitle={st.error} />;

  const renderPost = (post, i) => (
    <Reveal key={post._id} delay={i * 30}>
      <PostCard
        post={post}
        menu={user ? <PostMenu post={post} onDeleted={onDropPost} onUpdated={onDropPost} /> : null}
        onComment={() => router.push(`/feed/${post._id}`)}
      />
    </Reveal>
  );

  const empty = !st.pinned.length && !st.posts.length;

  return (
    <div className="space-y-6">
      {user ? (
        <Composer />
      ) : (
        <div className="card flex flex-col items-center justify-between gap-3 px-5 py-4 sm:flex-row">
          <p className="text-sm text-ink-muted">পোস্ট, প্রতিক্রিয়া ও মন্তব্য করতে সদস্য হিসেবে লগইন করুন।</p>
          <div className="flex shrink-0 gap-2">
            <Link href="/login" className="btn btn-md btn-primary">লগইন</Link>
            <Link href="/registration" className="btn btn-md btn-ghost">রেজিস্ট্রেশন</Link>
          </div>
        </div>
      )}

      {empty ? (
        <EmptyState icon="✍️" title="এখনো কোনো পোস্ট নেই" subtitle="প্রথম পোস্টটি আপনিই করুন — উপরে লিখুন।" />
      ) : (
        <>
          {st.pinned.map(renderPost)}
          {st.posts.map(renderPost)}
        </>
      )}

      {st.nextCursor && (
        <div className="pt-2 text-center">
          <button onClick={onLoadMore} disabled={st.more} className="btn btn-md btn-ghost">
            {st.more ? <Spinner /> : 'আরও দেখুন'}
          </button>
        </div>
      )}
    </div>
  );
}
