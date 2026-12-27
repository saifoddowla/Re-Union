'use client';

import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/lib/auth';
import { Alert, Spinner } from '@/components/ui/Bits';

/* সদস্যের "রেজিস্টার্ড মেম্বার" স্মারক কার্ড — একটি ফিক্সড বৃত্তাকার ফ্রেম (PNG,
   মাঝে স্বচ্ছ ওভাল) যার পেছনে সদস্য নিজের ছবি বসায়; ফ্রেমটি উপরে থেকে ছবিকে
   ওভাল আকৃতিতে মাস্ক করে। সদস্যের রেজিস্ট্রেশনের ছবি স্বয়ংক্রিয়ভাবে প্রি-লোড হয়,
   চাইলে বদলানো যায়।

   ডাউনলোড/প্রিন্ট একটি <canvas>-এ 2000×2000 রেজোলিউশনে কম্পোজিট করা হয় (স্ক্রিন
   সাইজ নির্বিশেষে ফুল-HD, প্রিন্ট-উপযোগী) — সাদা ব্যাকগ্রাউন্ড → ওভাল জায়গায় ছবি
   (cover-fit) → উপরে ফ্রেম। ছবি সার্ভারে যায় না; শুধু কার্ড ইমেজটিই ডাউনলোড হয়। */

const FRAME_SRC = '/reunion-frame.png';
// Central portrait oval — percentages taken verbatim from the supplied frame UI.
const OVAL = { left: 0.32578125, top: 0.2296875, width: 0.3671875, height: 0.4507812 };
const EXPORT_SIZE = 2000; // HD square output

// Load an image and resolve when ready (crossOrigin so same-origin /uploads can
// still be drawn to a canvas without tainting it).
function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export default function MemberMemorialCard() {
  const { user } = useAuth();
  const fileRef = useRef(null);
  // Pre-load the member's registration/profile photo into the oval.
  const [portrait, setPortrait] = useState(user?.photo || null);
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    // keep in sync if the auth photo arrives after mount
    if (!portrait && user?.photo) setPortrait(user.photo);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.photo]);

  const choose = () => fileRef.current?.click();
  const onPick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErr('');
    setPortrait(URL.createObjectURL(file));
  };

  // Composite the final card onto a high-resolution canvas: white bg → the
  // member's photo cover-fit into the oval box → the frame on top (its
  // transparent oval reveals the photo, the opaque ring masks the edges).
  const renderCanvas = async () => {
    const frame = await loadImage(FRAME_SRC);
    const N = EXPORT_SIZE;
    const canvas = document.createElement('canvas');
    canvas.width = N;
    canvas.height = N;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, N, N);
    if (portrait) {
      try {
        const p = await loadImage(portrait);
        const bx = OVAL.left * N, by = OVAL.top * N, bw = OVAL.width * N, bh = OVAL.height * N;
        const ir = p.width / p.height;
        const br = bw / bh;
        let dw, dh;
        if (ir > br) { dh = bh; dw = bh * ir; } else { dw = bw; dh = bw / ir; }
        ctx.drawImage(p, bx + (bw - dw) / 2, by + (bh - dh) / 2, dw, dh);
      } catch (_) {
        throw new Error('portrait-load');
      }
    }
    ctx.drawImage(frame, 0, 0, N, N);
    return canvas;
  };

  const download = async () => {
    setBusy('download'); setErr('');
    try {
      const canvas = await renderCanvas();
      const dataUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `reunion-member-${(user?.memberId || 'card').replace(/\s+/g, '')}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (e) {
      setErr(e?.message === 'portrait-load'
        ? 'ছবিটি লোড করা যায়নি — অন্য একটি ছবি নির্বাচন করুন'
        : 'কার্ড তৈরি করা যায়নি — আবার চেষ্টা করুন');
    } finally { setBusy(''); }
  };

  const print = async () => {
    setBusy('print'); setErr('');
    try {
      const canvas = await renderCanvas();
      const dataUrl = canvas.toDataURL('image/png');
      const win = window.open('', '_blank', 'width=900,height=900');
      if (!win) throw new Error('popup');
      win.document.write(
        `<html><head><title>স্মারক কার্ড — ${user?.name || ''}</title></head>` +
        `<body style="margin:0;display:grid;place-items:center;background:#fff">` +
        `<img src="${dataUrl}" style="width:100%;max-width:820px" onload="setTimeout(function(){window.print();},150)" />` +
        `</body></html>`
      );
      win.document.close();
    } catch (e) {
      setErr(e?.message === 'popup'
        ? 'প্রিন্ট উইন্ডো খোলা যায়নি — ব্রাউজারের পপ-আপ অনুমতি দিন'
        : 'প্রিন্ট করা যায়নি — আবার চেষ্টা করুন');
    } finally { setBusy(''); }
  };

  return (
    <div className="mx-auto grid max-w-2xl gap-6">
      <div className="overflow-hidden rounded-3xl border border-hairline bg-white shadow-soft">
        <div className="bg-[#bd0005] px-6 py-4">
          <h3 className="font-display text-lg font-bold text-white">স্মারক কার্ড — রেজিস্টার্ড মেম্বার</h3>
          <p className="mt-0.5 text-xs text-white/80">মাঝের ওভালে আপনার ছবি বসিয়ে হাই-কোয়ালিটি কার্ড ডাউনলোড বা প্রিন্ট করুন</p>
        </div>

        <div className="p-5 sm:p-6">
          {err && <div className="mb-4"><Alert tone="red">{err}</Alert></div>}

          {/* live preview — photo BEHIND the frame; the frame's transparent oval reveals it */}
          <div className="mmc-poster mx-auto">
            {portrait && (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="mmc-photo" src={portrait} alt="" />
            )}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="mmc-frame" src={FRAME_SRC} alt="বয়ড়া ইসরাইল আহমদ উচ্চ বিদ্যালয় পুনর্মিলনী ২০২৬ স্মারক" />
            <button type="button" className="mmc-oval" onClick={choose} aria-label="মাঝের ছবি পরিবর্তন করুন" title="ছবি পরিবর্তন করুন">
              <span className="mmc-oval-hint">📷 ছবি পরিবর্তন</span>
            </button>
          </div>

          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={onPick}
            className="hidden"
          />

          {/* actions */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button type="button" onClick={choose} className="btn btn-md btn-ghost sm:flex-1">
              <span className="mmc-plus">+</span> ছবি {portrait ? 'পরিবর্তন' : 'যুক্ত'} করুন
            </button>
            <button type="button" onClick={download} disabled={!!busy} className="btn btn-md btn-primary sm:flex-1">
              {busy === 'download' ? <Spinner className="border-white/40 border-t-white" /> : '📥 HD ডাউনলোড'}
            </button>
            <button type="button" onClick={print} disabled={!!busy} className="btn btn-md btn-gold sm:flex-1">
              {busy === 'print' ? 'তৈরি হচ্ছে…' : '🖨️ প্রিন্ট'}
            </button>
          </div>

          <p className="mt-4 text-center text-xs text-ink-muted">
            ছবিটি কোথাও আপলোড হয় না — শুধু আপনার তৈরি কার্ডটিই ডাউনলোড হয়। আউটপুট: {EXPORT_SIZE}×{EXPORT_SIZE}px উচ্চ-রেজোলিউশন।
          </p>
        </div>
      </div>
    </div>
  );
}
