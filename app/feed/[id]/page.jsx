'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import SiteShell from '@/components/SiteShell';
import PostCard from '@/components/feed/PostCard';
import PostMenu from '@/components/feed/PostMenu';
import CommentThread from '@/components/feed/CommentThread';
import { Spinner, EmptyState } from '@/components/ui/Bits';
import { useAuth } from '@/lib/auth';
import api, { apiError } from '@/lib/api';

export default function PostDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [post, setPost] = useState(null);
  const [state, setState] = useState({ loading: true, error: '' });

  const loadPost = useCallback(async () => {
    try {
      const { data } = await api.get(`/feed/posts/${id}`);
      setPost(data.data);
      setState({ loading: false, error: '' });
      // Unique-view tracking is member-only; anonymous visits simply aren't counted.
      if (user) api.post(`/feed/posts/${id}/view`, { source: 'post_page' }).catch(() => {});
    } catch (err) {
      setState({ loading: false, error: apiError(err) });
    }
  }, [id, user]);

  useEffect(() => {
    // Approved posts are public — load for everyone once auth state is known.
    if (authLoading) return;
    loadPost();
  }, [authLoading, loadPost]);

  const scrollToComments = () => {
    document.getElementById('comments')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <SiteShell>
      <div className="min-h-screen pt-24 pb-20">
        <div className="mx-auto w-full max-w-[680px] px-3 sm:px-4 lg:max-w-[800px]">
          <Link href="/feed" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-forest-700 hover:text-forest-800">
            ← আড্ডায় ফিরে যান
          </Link>

          {authLoading || state.loading ? (
            <div className="grid place-items-center py-20"><Spinner /></div>
          ) : state.error || !post ? (
            <EmptyState icon="🔍" title="পোস্ট পাওয়া যায়নি" subtitle={state.error || 'পোস্টটি হয়তো সরিয়ে ফেলা হয়েছে।'} />
          ) : (
            <div className="space-y-6">
              <PostCard
                post={post}
                detail
                menu={user ? <PostMenu post={post} onDeleted={() => router.push('/feed')} onUpdated={() => router.push('/feed')} /> : null}
                onComment={scrollToComments}
              />
              <div id="comments">
                <CommentThread
                  post={post}
                  onCountChange={(n) => setPost((p) => ({ ...p, counts: { ...p.counts, comments: n } }))}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </SiteShell>
  );
}
