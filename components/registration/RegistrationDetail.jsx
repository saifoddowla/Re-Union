'use client';

import { useRef, useState } from 'react';
import { toBn, bnDate } from '@/lib/format';
import { PAYMENT_LABELS, STATUS_LABELS } from '@/lib/site';

/* Admin/moderator full-detail view for ONE registration — shows every field
   including the per-person guest breakdown (নাম/বয়স/সম্পর্ক/সাইজ/ফি), and lets a
   manager download the whole thing as a PDF or print it in one click. The PDF is
   rasterised from the on-screen card (same html-to-image + jsPDF approach as the
   member ReceiptSlip) so it is pixel-identical to what is shown. */

const FAMILY_MEMBER_FEE = 500;

function Row({ label, value, mono }) {
  if (value === '' || value === null || value === undefined) return null;
  return (
    <div className="flex gap-2 py-1 text-sm">
      <span className="min-w-[128px] shrink-0 font-medium text-ink-soft">{label}</span>
      <span className={`text-ink ${mono ? 'font-mono' : ''}`}>{value}</span>
    </div>
  );
}

export default function RegistrationDetail({ reg, onClose }) {
  const cardRef = useRef(null);
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  if (!reg) return null;

  const guests = Array.isArray(reg.guests) ? reg.guests : [];
  const amount = reg.payment?.amount ?? reg.fee ?? 0;
  const regId = reg.regCode || String(reg._id || '').slice(-8).toUpperCase();
  const fileTag = reg.regCode || reg.formNo || regId || 'reg';

  const capturePng = async () => {
    const { toPng } = await import('html-to-image');
    await new Promise((r) => setTimeout(r, 60));
    return toPng(cardRef.current, { pixelRatio: 2, cacheBust: true, backgroundColor: '#ffffff' });
  };

  const downloadPdf = async () => {
    setBusy('pdf'); setErr('');
    try {
      const dataUrl = await capturePng();
      const { jsPDF } = await import('jspdf');
      const img = new Image();
      await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = dataUrl; });
      const w = img.width / 2; const h = img.height / 2;
      const pdf = new jsPDF({ orientation: w > h ? 'l' : 'p', unit: 'px', format: [w, h] });
      pdf.addImage(dataUrl, 'PNG', 0, 0, w, h);
      pdf.save(`registration-${fileTag}.pdf`);
    } catch (_) {
      setErr('PDF তৈরি করা যায়নি — আবার চেষ্টা করুন');
    } finally { setBusy(''); }
  };

  const printCard = async () => {
    setBusy('print'); setErr('');
    try {
      const dataUrl = await capturePng();
      const win = window.open('', '_blank', 'width=900,height=800');
      if (!win) throw new Error('popup blocked');
      win.document.write(
        `<html><head><title>রেজিস্ট্রেশন — ${regId}</title></head>` +
        `<body style="margin:0;display:grid;place-items:start center;background:#fff">` +
        `<img src="${dataUrl}" style="width:100%;max-width:820px" onload="setTimeout(function(){window.print();},150)" />` +
        `</body></html>`
      );
      win.document.close();
    } catch (_) {
      setErr('প্রিন্ট উইন্ডো খোলা যায়নি — ব্রাউজারের পপ-আপ অনুমতি দিন');
    } finally { setBusy(''); }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="my-6 w-full max-w-2xl rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* toolbar (not part of the printed card) */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline px-5 py-3">
          <h3 className="font-display text-base font-bold text-ink">রেজিস্ট্রেশন বিস্তারিত</h3>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={downloadPdf} disabled={!!busy} className="btn btn-primary px-4 py-2 text-xs">
              {busy === 'pdf' ? 'তৈরি হচ্ছে…' : '📄 PDF ডাউনলোড'}
            </button>
            <button type="button" onClick={printCard} disabled={!!busy} className="btn btn-gold px-4 py-2 text-xs">
              {busy === 'print' ? 'তৈরি হচ্ছে…' : '🖨️ প্রিন্ট'}
            </button>
            <button type="button" onClick={onClose} className="btn btn-ghost px-4 py-2 text-xs">✕ বন্ধ</button>
          </div>
        </div>
        {err && <p className="px-5 pt-3 text-sm text-red-600">{err}</p>}

        {/* printable card */}
        <div ref={cardRef} className="space-y-4 bg-white p-6">
          <div className="flex items-start justify-between gap-4 border-b border-hairline pb-3">
            <div>
              <div className="font-display text-lg font-bold text-ink">{reg.name}</div>
              <div className="text-sm text-ink-muted">{toBn(reg.mobile)}{reg.email ? ` · ${reg.email}` : ''}</div>
            </div>
            {reg.photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={reg.photo} alt="ছবি" className="h-20 w-20 rounded-lg border border-hairline object-cover" />
            ) : null}
          </div>

          <div className="grid gap-x-6 sm:grid-cols-2">
            <Row label="ফরম নং" value={reg.formNo ? toBn(reg.formNo) : ''} mono />
            <Row label="রেজিস্ট্রেশন আইডি" value={regId} mono />
            <Row label="ব্যাচ (এসএসসি)" value={toBn(reg.batch)} />
            <Row label="পেশা" value={reg.profession} />
            <Row label="বর্তমান ঠিকানা" value={reg.currentAddress} />
            <Row label="স্থায়ী ঠিকানা" value={reg.permanentAddress} />
            <Row label="স্ট্যাটাস" value={STATUS_LABELS[reg.status] || reg.status} />
            <Row label="সদস্য আইডি" value={reg.memberId} mono />
            <Row label="জমার তারিখ" value={reg.createdAt ? bnDate(reg.createdAt) : ''} />
            <Row label="উৎস" value={reg.source === 'offline' ? `অফলাইন${reg.addedByName ? ` · ${reg.addedByName}` : ''}` : 'অনলাইন'} />
          </div>

          {/* attendees */}
          <div>
            <div className="mb-1 text-sm font-bold text-ink">
              অংশগ্রহণকারী: {toBn(reg.totalPeople || 1 + guests.length)} জন
              <span className="ml-1 font-normal text-ink-muted">(নিবন্ধনকারী + {toBn(guests.length)} জন অতিথি)</span>
            </div>
            <div className="overflow-hidden rounded-lg border border-hairline">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-ink/[0.03] text-left text-xs text-ink-muted">
                    <th className="px-3 py-2 font-semibold">#</th>
                    <th className="px-3 py-2 font-semibold">নাম</th>
                    <th className="px-3 py-2 font-semibold">বয়স</th>
                    <th className="px-3 py-2 font-semibold">সম্পর্ক</th>
                    <th className="px-3 py-2 font-semibold">টি-শার্ট</th>
                    <th className="px-3 py-2 text-right font-semibold">ফি</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t border-hairline">
                    <td className="px-3 py-2">১</td>
                    <td className="px-3 py-2 font-medium text-ink">{reg.name} <span className="text-xs text-ink-muted">(নিবন্ধনকারী)</span></td>
                    <td className="px-3 py-2">—</td>
                    <td className="px-3 py-2">—</td>
                    <td className="px-3 py-2">{reg.tshirtSize || '—'}</td>
                    <td className="px-3 py-2 text-right">৳{toBn(reg.fee ?? 1000)}</td>
                  </tr>
                  {guests.map((g, i) => (
                    <tr key={i} className="border-t border-hairline">
                      <td className="px-3 py-2">{toBn(i + 2)}</td>
                      <td className="px-3 py-2 text-ink">{g.name || '—'}</td>
                      <td className="px-3 py-2">{g.age === null || g.age === undefined || g.age === '' ? '—' : toBn(g.age)}</td>
                      <td className="px-3 py-2">{g.relation || '—'}</td>
                      <td className="px-3 py-2">{g.tshirtSize || '—'}</td>
                      <td className="px-3 py-2 text-right">
                        {(g.fee ?? FAMILY_MEMBER_FEE) === 0
                          ? <span className="font-semibold text-forest-700">ফ্রি</span>
                          : `৳${toBn(g.fee ?? FAMILY_MEMBER_FEE)}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* money */}
          <div className="grid gap-x-6 rounded-lg bg-forest-50/50 p-3 sm:grid-cols-2">
            <Row label="পেমেন্ট মাধ্যম" value={PAYMENT_LABELS[reg.payment?.method] || reg.payment?.method} />
            <Row label="ট্রানজেকশন আইডি" value={reg.payment?.transactionId} mono />
            <Row label="বিশেষ অনুদান" value={reg.donation ? `৳${toBn(reg.donation)}` : '৳০'} />
            <Row label="পেমেন্ট স্ট্যাটাস" value={STATUS_LABELS[reg.payment?.status] || reg.payment?.status} />
            <div className="col-span-full mt-1 flex items-center gap-2 border-t border-forest-200 pt-2">
              <span className="min-w-[128px] font-bold text-ink">সর্বমোট</span>
              <span className="text-lg font-bold text-forest-700">৳{toBn(amount)}</span>
            </div>
          </div>

          {reg.reviewNote ? <Row label="নোট" value={reg.reviewNote} /> : null}
        </div>
      </div>
    </div>
  );
}
