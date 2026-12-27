'use client';

import { useState } from 'react';
import Avatar from './Avatar';
import { Spinner } from '@/components/ui/Bits';
import { useAuth } from '@/lib/auth';
import api, { apiError } from '@/lib/api';
import { textToHtml } from '@/lib/feedText';

// Compose a comment or a reply (pass `parent`). Calls onDone(newComment).
export default function CommentComposer({ postId, parent = null, onDone, onCancel, autoFocus = false, placeholder = 'মন্তব্য লিখুন…' }) {
  const { user } = useAuth();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const submit = async () => {
    if (!text.trim() || busy) return;
    setBusy(true);
    setErr('');
    try {
      const { data } = await api.post(`/feed/posts/${postId}/comments`, {
        body: textToHtml(text),
        parent: parent || undefined,
      });
      setText('');
      onDone?.(data.data);
    } catch (e) {
      setErr(apiError(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex gap-2.5">
      <Avatar user={user} size={36} />
      <div className="min-w-0 flex-1">
        <textarea
          autoFocus={autoFocus}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); submit(); }
          }}
          rows={parent ? 2 : 2}
          placeholder={placeholder}
          className="field min-h-[44px] resize-y py-2 text-sm"
        />
        {err && <p className="mt-1 text-xs text-red-600">{err}</p>}
        <div className="mt-2 flex items-center gap-2">
          <button onClick={submit} disabled={!text.trim() || busy} className="btn btn-md btn-primary px-4 py-1.5 text-sm">
            {busy ? <Spinner className="border-white/40 border-t-white" /> : parent ? 'উত্তর দিন' : 'মন্তব্য করুন'}
          </button>
          {onCancel && <button onClick={onCancel} className="btn btn-md btn-ghost px-4 py-1.5 text-sm">বাতিল</button>}
        </div>
      </div>
    </div>
  );
}
