'use client';

import { useState, useRef, useEffect } from 'react';
import Modal from './Modal';
import Composer from './Composer';
import ReportDialog from './ReportDialog';
import { useAuth } from '@/lib/auth';
import api from '@/lib/api';

// Kebab menu on a post: owner → edit / delete; others → report.
export default function PostMenu({ post, onUpdated, onDeleted }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [reporting, setReporting] = useState(false);
  const ref = useRef(null);

  const isOwner = user && post.author && String(post.author._id) === String(user._id);
  const isMod = user && ['moderator', 'admin', 'owner'].includes(user.role);
  // Author can edit their own post; staff (moderator/admin/super-admin) can edit any post.
  const canEdit = isOwner || isMod;

  useEffect(() => {
    const onDoc = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const remove = async () => {
    setOpen(false);
    // eslint-disable-next-line no-alert
    if (!window.confirm('পোস্টটি মুছে ফেলবেন?')) return;
    try { await api.delete(`/feed/posts/${post._id}`); onDeleted?.(post._id); } catch (_) { /* ignore */ }
  };

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((v) => !v)} className="grid h-8 w-8 place-items-center rounded-full text-ink-muted transition-colors hover:bg-canvas" aria-label="অপশন">⋯</button>
      {open && (
        <div className="absolute right-0 top-9 z-20 w-40 overflow-hidden rounded-2xl border border-hairline bg-surface py-1 shadow-lift">
          {canEdit && (
            <button onClick={() => { setOpen(false); setEditing(true); }} className="block w-full px-4 py-2 text-left text-sm text-ink-soft hover:bg-canvas">✏️ সম্পাদনা</button>
          )}
          {isOwner && (
            <button onClick={remove} className="block w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-canvas">🗑️ মুছে ফেলুন</button>
          )}
          {!isOwner && (
            <button onClick={() => { setOpen(false); setReporting(true); }} className="block w-full px-4 py-2 text-left text-sm text-ink-soft hover:bg-canvas">🚩 রিপোর্ট</button>
          )}
          {isMod && !isOwner && (
            <a href="/moderator" className="block w-full px-4 py-2 text-left text-sm text-ink-soft hover:bg-canvas">🛡️ মডারেশন</a>
          )}
        </div>
      )}

      {editing && (
        <Modal open onClose={() => setEditing(false)} title="পোস্ট সম্পাদনা" maxWidth="max-w-xl">
          <Composer editPost={post} onPosted={(updated) => { setEditing(false); onUpdated?.(updated); }} />
        </Modal>
      )}
      {reporting && <ReportDialog targetType="Post" targetId={post._id} onClose={() => setReporting(false)} />}
    </div>
  );
}
