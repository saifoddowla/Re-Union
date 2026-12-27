'use client';

import { useState, useEffect, useCallback } from 'react';
import { Panel } from './Bits';
import { Spinner, EmptyState, Badge } from '@/components/ui/Bits';
import { useAuth } from '@/lib/auth';
import { toBn, bnDate } from '@/lib/format';
import { bnRelativeTime, totalReactions } from '@/lib/feedHelpers';
import api, { apiError } from '@/lib/api';

const POST_STATUS = {
  draft: { label: 'খসড়া', tone: 'slate' }, pending: { label: 'অপেক্ষমাণ', tone: 'gold' },
  approved: { label: 'অনুমোদিত', tone: 'forest' }, rejected: { label: 'বাতিল', tone: 'red' },
  hidden: { label: 'আড়াল', tone: 'slate' }, removed: { label: 'অপসারিত', tone: 'red' },
};
const REPORT_STATUS = {
  open: { label: 'খোলা', tone: 'gold' }, reviewing: { label: 'পর্যালোচনাধীন', tone: 'blue' },
  resolved: { label: 'সমাধান', tone: 'forest' }, dismissed: { label: 'খারিজ', tone: 'slate' },
};
const ACTION_BN = {
  approve: 'অনুমোদন', reject: 'বাতিল', hide: 'আড়াল', unhide: 'পুনঃপ্রকাশ', pin: 'পিন', unpin: 'আনপিন',
  soft_delete: 'অপসারণ', restore: 'পুনরুদ্ধার', hide_comment: 'মন্তব্য আড়াল', remove_comment: 'মন্তব্য অপসারণ',
  unhide_comment: 'মন্তব্য পুনঃপ্রকাশ', restore_comment: 'মন্তব্য পুনরুদ্ধার', resolve_report: 'রিপোর্ট সমাধান', dismiss_report: 'রিপোর্ট খারিজ',
};

const SUBTABS = [
  { key: 'queue', label: 'অপেক্ষমাণ', icon: '⏳' },
  { key: 'reports', label: 'রিপোর্ট', icon: '🚩' },
  { key: 'posts', label: 'সব পোস্ট', icon: '🗂️' },
  { key: 'audit', label: 'অডিট লগ', icon: '📜', adminOnly: true },
];

export default function FeedModeration() {
  const { user } = useAuth();
  const isAdmin = ['admin', 'owner'].includes(user?.role); // owner has full admin power
  const [sub, setSub] = useState('queue');
  const tabs = SUBTABS.filter((t) => !t.adminOnly || isAdmin);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setSub(t.key)}
            className={`chip px-4 py-2 text-sm ${sub === t.key ? 'bg-forest-600 text-white' : 'bg-white text-ink-soft ring-1 ring-hairline hover:bg-canvas'}`}
          >
            <span>{t.icon}</span> {t.label}
          </button>
        ))}
      </div>

      {sub === 'queue' && <Queue />}
      {sub === 'reports' && <Reports />}
      {sub === 'posts' && <PostsBrowser />}
      {sub === 'audit' && isAdmin && <Audit />}
    </div>
  );
}

// ── shared bits ───────────────────────────────────────────
function excerpt(text = '', n = 160) {
  const t = (text || '').trim();
  return t.length > n ? `${t.slice(0, n)}…` : t || '(কোনো লেখা নেই)';
}

function ModStatus({ status }) {
  const s = POST_STATUS[status] || { label: status, tone: 'slate' };
  return <Badge tone={s.tone}>{s.label}</Badge>;
}

function ActionBtn({ onClick, children, tone = 'ghost', busy }) {
  const tones = {
    ghost: 'border border-hairline text-ink-soft hover:bg-canvas',
    forest: 'bg-forest-600 text-white hover:bg-forest-700',
    gold: 'bg-gold-300 text-forest-900 hover:bg-gold-400',
    red: 'bg-red-50 text-red-700 hover:bg-red-100',
  };
  return (
    <button onClick={onClick} disabled={busy} className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 ${tones[tone]}`}>
      {children}
    </button>
  );
}

// Post moderation action row — actions depend on current status.
function PostActions({ post, onUpdated }) {
  const [busy, setBusy] = useState(false);
  const act = async (action, method = 'post', needReason = false) => {
    let reason = '';
    if (needReason) {
      // eslint-disable-next-line no-alert
      reason = window.prompt(`${ACTION_BN[action] || action} — কারণ (ঐচ্ছিক):`, '') ?? '';
    }
    setBusy(true);
    try {
      const url = `/admin/moderation/posts/${post._id}${action ? `/${action}` : ''}`;
      const { data } = method === 'delete' ? await api.delete(url, { data: { reason } }) : await api.post(url, { reason });
      onUpdated(data.data || { ...post, status: 'removed' });
    } catch (e) {
      // eslint-disable-next-line no-alert
      window.alert(apiError(e));
    } finally {
      setBusy(false);
    }
  };

  const s = post.status;
  return (
    <div className="flex flex-wrap gap-1.5">
      {(s === 'pending' || s === 'rejected' || s === 'hidden') && <ActionBtn tone="forest" busy={busy} onClick={() => act('approve')}>✅ অনুমোদন</ActionBtn>}
      {(s === 'pending') && <ActionBtn tone="red" busy={busy} onClick={() => act('reject', 'post', true)}>🚫 বাতিল</ActionBtn>}
      {s === 'approved' && <ActionBtn busy={busy} onClick={() => act('hide', 'post', true)}>🙈 আড়াল</ActionBtn>}
      {s === 'approved' && (post.isPinned
        ? <ActionBtn busy={busy} onClick={() => act('unpin')}>📌 আনপিন</ActionBtn>
        : <ActionBtn tone="gold" busy={busy} onClick={() => act('pin')}>📌 পিন</ActionBtn>)}
      {s !== 'removed' && <ActionBtn tone="red" busy={busy} onClick={() => act('', 'delete', true)}>🗑️ অপসারণ</ActionBtn>}
      {s === 'removed' && <ActionBtn tone="forest" busy={busy} onClick={() => act('restore')}>♻️ পুনরুদ্ধার</ActionBtn>}
    </div>
  );
}

function PostRow({ post, onUpdated }) {
  return (
    <div className="rounded-2xl border border-hairline p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-sm font-semibold text-ink">
            {post.author?.name || 'সদস্য'}
            {post.author?.batch ? <span className="text-xs font-normal text-ink-faint">ব্যাচ {toBn(post.author.batch)}</span> : null}
            <ModStatus status={post.status} />
            {post.isPinned && <span className="chip bg-gold-50 text-gold-700">পিন</span>}
          </p>
          <p className="mt-1 text-sm text-ink-muted">{excerpt(post.bodyText)}</p>
          <p className="mt-1.5 flex flex-wrap gap-3 text-xs text-ink-faint">
            <span>{bnRelativeTime(post.submittedAt || post.createdAt)}</span>
            {post.media?.length ? <span>🖼️ {toBn(post.media.length)}</span> : null}
            {post.videoLinks?.length ? <span>🎬 {toBn(post.videoLinks.length)}</span> : null}
            <span>❤️ {toBn(totalReactions(post.reactionCounts))}</span>
            <span>💬 {toBn(post.counts?.comments || 0)}</span>
            {post.counts?.reports ? <span className="text-red-600">🚩 {toBn(post.counts.reports)}</span> : null}
          </p>
        </div>
      </div>
      <div className="mt-3"><PostActions post={post} onUpdated={onUpdated} /></div>
    </div>
  );
}

// Generic paged list loader.
function usePaged(path, baseParams = {}) {
  const [items, setItems] = useState([]);
  const [nextCursor, setNextCursor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [more, setMore] = useState(false);
  const [error, setError] = useState('');
  const key = JSON.stringify(baseParams);

  const fetchPage = useCallback(async (cursor) => {
    try {
      const { data } = await api.get(path, { params: { ...JSON.parse(key), cursor, limit: 15 } });
      const arrKey = Object.keys(data.data).find((k) => Array.isArray(data.data[k]));
      const arr = data.data[arrKey] || [];
      setItems((prev) => (cursor ? [...prev, ...arr] : arr));
      setNextCursor(data.data.nextCursor);
      setError('');
    } catch (e) {
      setError(apiError(e));
    } finally {
      setLoading(false);
      setMore(false);
    }
  }, [path, key]);

  useEffect(() => { setLoading(true); fetchPage(); }, [fetchPage]);

  const loadMore = () => { setMore(true); fetchPage(nextCursor); };
  return { items, setItems, nextCursor, loading, more, error, loadMore, reload: () => fetchPage() };
}

function PagedShell({ loading, error, empty, emptyTitle, children, nextCursor, more, onMore }) {
  if (loading) return <div className="grid place-items-center py-16"><Spinner /></div>;
  if (error) return <EmptyState icon="⚠️" title="লোড করা যায়নি" subtitle={error} />;
  if (empty) return <EmptyState icon="✨" title={emptyTitle} />;
  return (
    <div className="space-y-3">
      {children}
      {nextCursor && <div className="text-center"><button onClick={onMore} disabled={more} className="btn btn-md btn-ghost">{more ? <Spinner /> : 'আরও'}</button></div>}
    </div>
  );
}

// ── Queue ─────────────────────────────────────────────────
function Queue() {
  const { items, setItems, nextCursor, loading, more, error, loadMore } = usePaged('/admin/moderation/queue');
  const onUpdated = (p) => setItems((prev) => prev.filter((x) => String(x._id) !== String(p._id)));
  return (
    <Panel title="অপেক্ষমাণ পোস্ট">
      <PagedShell loading={loading} error={error} empty={!items.length} emptyTitle="অপেক্ষমাণ কিছু নেই — সব দেখা হয়ে গেছে!" nextCursor={nextCursor} more={more} onMore={loadMore}>
        {items.map((p) => <PostRow key={p._id} post={p} onUpdated={onUpdated} />)}
      </PagedShell>
    </Panel>
  );
}

// ── Posts browser ─────────────────────────────────────────
function PostsBrowser() {
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [applied, setApplied] = useState({ status: '', q: '' });
  const { items, setItems, nextCursor, loading, more, error, loadMore } = usePaged('/admin/moderation/posts', applied);
  const onUpdated = (p) => setItems((prev) => prev.map((x) => (String(x._id) === String(p._id) ? p : x)));

  return (
    <Panel title="সব পোস্ট">
      <div className="mb-4 flex flex-wrap gap-2">
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="field w-auto py-2 text-sm">
          <option value="">সব স্ট্যাটাস</option>
          {Object.entries(POST_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="খুঁজুন…" className="field w-auto flex-1 py-2 text-sm" onKeyDown={(e) => e.key === 'Enter' && setApplied({ status, q })} />
        <button onClick={() => setApplied({ status, q })} className="btn btn-md btn-primary">খুঁজুন</button>
      </div>
      <PagedShell loading={loading} error={error} empty={!items.length} emptyTitle="কোনো পোস্ট নেই" nextCursor={nextCursor} more={more} onMore={loadMore}>
        {items.map((p) => <PostRow key={p._id} post={p} onUpdated={onUpdated} />)}
      </PagedShell>
    </Panel>
  );
}

// ── Reports ───────────────────────────────────────────────
function Reports() {
  const [status, setStatus] = useState('open');
  const { items, setItems, nextCursor, loading, more, error, loadMore } = usePaged('/admin/moderation/reports', { status });
  const [busyId, setBusyId] = useState(null);

  const resolve = async (rep, action) => {
    setBusyId(rep._id);
    try {
      // eslint-disable-next-line no-alert
      const note = window.prompt('নোট (ঐচ্ছিক):', '') ?? '';
      const { data } = await api.post(`/admin/moderation/reports/${rep._id}/${action}`, { note });
      setItems((prev) => prev.map((r) => (String(r._id) === String(rep._id) ? data.data : r)));
    } catch (e) {
      // eslint-disable-next-line no-alert
      window.alert(apiError(e));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Panel title="রিপোর্ট"
      action={
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="field w-auto py-1.5 text-sm">
          {Object.entries(REPORT_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      }
    >
      <PagedShell loading={loading} error={error} empty={!items.length} emptyTitle="কোনো রিপোর্ট নেই" nextCursor={nextCursor} more={more} onMore={loadMore}>
        {items.map((rep) => {
          const rs = REPORT_STATUS[rep.status] || {};
          return (
            <div key={rep._id} className="rounded-2xl border border-hairline p-4">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <Badge tone="red">{rep.reason}</Badge>
                <Badge tone={rs.tone}>{rs.label}</Badge>
                <span className="text-xs text-ink-faint">{bnRelativeTime(rep.createdAt)}</span>
                <span className="text-xs text-ink-muted">রিপোর্টার: {rep.reporter?.name || '—'}</span>
              </div>
              {rep.details && <p className="mt-2 rounded-xl bg-canvas px-3 py-2 text-sm text-ink-soft">“{rep.details}”</p>}
              <div className="mt-2 rounded-xl border border-hairline/70 bg-white px-3 py-2 text-sm">
                <span className="text-xs uppercase text-ink-faint">{rep.targetType === 'Post' ? 'পোস্ট' : 'মন্তব্য'}: </span>
                <span className="text-ink-soft">{excerpt(rep.target?.bodyText, 120)}</span>
                {rep.target?._id && rep.targetType === 'Post' && (
                  <a href={`/feed/${rep.target._id}`} target="_blank" rel="noreferrer" className="ml-2 text-xs text-forest-700 hover:underline">দেখুন ↗</a>
                )}
              </div>
              {(rep.status === 'open' || rep.status === 'reviewing') && (
                <div className="mt-3 flex gap-1.5">
                  <ActionBtn tone="forest" busy={busyId === rep._id} onClick={() => resolve(rep, 'resolve')}>✅ সমাধান</ActionBtn>
                  <ActionBtn busy={busyId === rep._id} onClick={() => resolve(rep, 'dismiss')}>খারিজ</ActionBtn>
                </div>
              )}
              {rep.resolutionNote && <p className="mt-2 text-xs text-ink-faint">নোট: {rep.resolutionNote}</p>}
            </div>
          );
        })}
      </PagedShell>
    </Panel>
  );
}

// ── Audit ─────────────────────────────────────────────────
function Audit() {
  const { items, nextCursor, loading, more, error, loadMore } = usePaged('/admin/moderation/audit');
  return (
    <Panel title="অডিট লগ">
      <PagedShell loading={loading} error={error} empty={!items.length} emptyTitle="কোনো লগ নেই" nextCursor={nextCursor} more={more} onMore={loadMore}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-hairline text-left text-xs uppercase text-ink-muted">
                <th className="py-2 pr-3">সময়</th><th className="px-3 py-2">মডারেটর</th><th className="px-3 py-2">অ্যাকশন</th><th className="px-3 py-2">টার্গেট</th><th className="py-2 pl-3">কারণ</th>
              </tr>
            </thead>
            <tbody>
              {items.map((e) => (
                <tr key={e._id} className="border-b border-hairline/60 last:border-0">
                  <td className="py-2 pr-3 text-xs text-ink-faint">{bnDate(e.createdAt)}</td>
                  <td className="px-3 py-2 text-ink-soft">{e.actor?.name || '—'}</td>
                  <td className="px-3 py-2"><Badge tone="blue">{ACTION_BN[e.action] || e.action}</Badge></td>
                  <td className="px-3 py-2 text-xs text-ink-muted">{e.targetType === 'Post' ? 'পোস্ট' : e.targetType === 'Comment' ? 'মন্তব্য' : 'রিপোর্ট'}</td>
                  <td className="py-2 pl-3 text-xs text-ink-muted">{e.reason || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </PagedShell>
    </Panel>
  );
}
