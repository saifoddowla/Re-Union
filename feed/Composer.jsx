'use client';

import { useState, useRef } from 'react';
import Avatar from './Avatar';
import { Spinner, Alert } from '@/components/ui/Bits';
import { useAuth } from '@/lib/auth';
import api, { apiError } from '@/lib/api';
import { textToHtml, htmlToText } from '@/lib/feedText';

const MAX_IMAGES = 10;

// Post composer. Create mode is an inline expanding card; pass `editPost` to
// edit an existing post (used inside a Modal). Calls onPosted(result, isEdit).
export default function Composer({ editPost = null, onPosted, autoExpand = false }) {
  const { user } = useAuth();
  const isEdit = !!editPost;
  const [expanded, setExpanded] = useState(autoExpand || isEdit);
  const [text, setText] = useState(isEdit ? htmlToText(editPost.bodyHtml || '') : '');
  const [images, setImages] = useState(isEdit ? editPost.media || [] : []);
  const [videos, setVideos] = useState(isEdit ? (editPost.videoLinks || []).map((v) => v.url) : []);
  const [videoInput, setVideoInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [done, setDone] = useState('');
  const fileRef = useRef(null);

  const canPost = text.trim() || images.length || videos.length;

  const pickImages = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    // Cap to remaining capacity up front (state won't update mid-loop).
    const remaining = MAX_IMAGES - images.length;
    const toUpload = files.slice(0, Math.max(0, remaining));
    if (!toUpload.length) return;
    setErr('');
    setUploading(true);
    try {
      for (const file of toUpload) {
        const fd = new FormData();
        fd.append('image', file);
        // eslint-disable-next-line no-await-in-loop
        const { data } = await api.post('/feed/uploads', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        setImages((prev) => (prev.length < MAX_IMAGES ? [...prev, data.data] : prev));
      }
    } catch (e2) {
      setErr(apiError(e2));
    } finally {
      setUploading(false);
    }
  };

  const addVideo = () => {
    const url = videoInput.trim();
    if (!/^https?:\/\//i.test(url)) { setErr('সঠিক ভিডিও লিংক দিন'); return; }
    if (videos.length >= 5) return;
    setVideos((prev) => [...prev, url]);
    setVideoInput('');
    setErr('');
  };

  const submit = async () => {
    if (!canPost || busy) return;
    setBusy(true);
    setErr('');
    const payload = { body: textToHtml(text), media: images, videoLinks: videos };
    try {
      if (isEdit) {
        const { data } = await api.patch(`/feed/posts/${editPost._id}`, payload);
        onPosted?.(data.data, true);
      } else {
        const { data } = await api.post('/feed/posts', payload);
        setDone('আপনার পোস্টটি পর্যালোচনার জন্য পাঠানো হয়েছে — অনুমোদনের পর আড্ডায় দেখা যাবে।');
        setText(''); setImages([]); setVideos([]); setExpanded(false);
        setTimeout(() => setDone(''), 6000);
        onPosted?.(data.data, false);
      }
    } catch (e2) {
      setErr(apiError(e2));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={isEdit ? '' : 'card p-4'}>
      {done && !isEdit && <Alert tone="forest">{done}</Alert>}

      {!expanded ? (
        <button
          type="button"
          onClick={() => { setDone(''); setExpanded(true); }}
          className="mt-0 flex w-full items-center gap-3 rounded-2xl border border-hairline bg-canvas/60 px-4 py-3 text-left text-ink-muted transition-colors hover:bg-canvas"
        >
          <Avatar user={user} size={40} />
          <span>মনের কথা লিখুন, {user?.name?.split(' ')[0] || 'বন্ধু'}…</span>
        </button>
      ) : (
        <div className={done ? 'mt-4' : ''}>
          <div className="flex items-center gap-3">
            <Avatar user={user} size={40} />
            <div className="min-w-0">
              <p className="font-semibold text-ink">{user?.name}</p>
              <p className="text-xs text-ink-muted">কমিউনিটিতে শেয়ার করুন</p>
            </div>
          </div>

          <textarea
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            placeholder="আপনার স্মৃতি, ভাবনা বা খবর লিখুন…"
            className="field mt-3 min-h-[110px] resize-y"
          />

          {/* Image previews */}
          {images.length > 0 && (
            <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-5">
              {images.map((m, i) => (
                <div key={i} className="relative aspect-square overflow-hidden rounded-xl border border-hairline">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={m.url} alt="" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setImages((p) => p.filter((_, j) => j !== i))}
                    className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-forest-950/60 text-xs text-white hover:bg-forest-950/80"
                    aria-label="সরান"
                  >✕</button>
                </div>
              ))}
            </div>
          )}

          {/* Video chips */}
          {videos.length > 0 && (
            <div className="mt-3 space-y-1.5">
              {videos.map((v, i) => (
                <div key={i} className="flex items-center gap-2 rounded-xl border border-hairline bg-canvas/60 px-3 py-2 text-sm">
                  <span>🎬</span>
                  <span className="flex-1 truncate text-ink-soft">{v}</span>
                  <button type="button" onClick={() => setVideos((p) => p.filter((_, j) => j !== i))} className="text-ink-muted hover:text-ink" aria-label="সরান">✕</button>
                </div>
              ))}
            </div>
          )}

          {/* Video link input */}
          <div className="mt-3 flex gap-2">
            <input
              value={videoInput}
              onChange={(e) => setVideoInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addVideo())}
              placeholder="ইউটিউব / ভিমিও লিংক যোগ করুন"
              className="field flex-1 py-2 text-sm"
            />
            <button type="button" onClick={addVideo} className="btn btn-md btn-ghost shrink-0">যোগ</button>
          </div>

          {err && <div className="mt-3"><Alert tone="red">{err}</Alert></div>}

          <div className="mt-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={pickImages} />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading || images.length >= MAX_IMAGES}
                className="btn btn-md btn-ghost"
              >
                {uploading ? <Spinner /> : '🖼️ ছবি'}
              </button>
              <span className="text-xs text-ink-faint">{images.length}/{MAX_IMAGES}</span>
            </div>
            <div className="flex items-center gap-2">
              {!isEdit && <button type="button" onClick={() => setExpanded(false)} className="btn btn-md btn-ghost">বাতিল</button>}
              <button type="button" onClick={submit} disabled={!canPost || busy} className="btn btn-md btn-primary">
                {busy ? <Spinner className="border-white/40 border-t-white" /> : isEdit ? 'সংরক্ষণ' : 'পোস্ট করুন'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
