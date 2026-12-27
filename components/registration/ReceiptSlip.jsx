'use client';

import { useRef, useEffect, useCallback, useState } from 'react';
import { useSettings } from '@/lib/settings';

/* The user's cut-out receipt card (নিচের ✂ অংশ) — same paper design, rendered
   standalone on the status page ONLY after approval (payment verified).
   Download-PDF and Print both rasterize the card to an IMAGE first, so the
   output is pixel-identical to what's on screen (seal, badge, colours — all
   preserved regardless of the browser's "background graphics" print setting). */

const SIZES = ['S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL'];

export default function ReceiptSlip({ data }) {
  const { formNo = '', name = '', batch = '', totalPeople = 1, amount = 0, transactionId = '', regCode = '', regShortId = '', tshirtSize = '', guests = [] } = data || {};
  const amountText = `${Number(amount).toLocaleString('en-US')} টাকা`;
  const { settings } = useSettings();
  const logo = settings?.logo || '';
  const displayRegId = regCode || regShortId;
  const sheetRef = useRef(null);
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');

  // Snapshot the (unscaled, 1160px-wide) card as a hi-res PNG data-URL.
  const capturePng = async () => {
    const { toPng } = await import('html-to-image');
    await new Promise((r) => setTimeout(r, 60)); // let fonts settle
    return toPng(sheetRef.current, { pixelRatio: 2, cacheBust: true });
  };

  const downloadPdf = async () => {
    setBusy('pdf'); setErr('');
    try {
      const dataUrl = await capturePng();
      const { jsPDF } = await import('jspdf');
      const img = new Image();
      await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = dataUrl; });
      const w = img.width / 2; const h = img.height / 2; // back to CSS px
      const pdf = new jsPDF({ orientation: w > h ? 'l' : 'p', unit: 'px', format: [w, h] });
      pdf.addImage(dataUrl, 'PNG', 0, 0, w, h);
      pdf.save(`reunion-receipt-${regCode || regShortId || formNo || 'card'}.pdf`);
    } catch (_) {
      setErr('PDF তৈরি করা যায়নি — আবার চেষ্টা করুন');
    } finally { setBusy(''); }
  };

  const printCard = async () => {
    setBusy('print'); setErr('');
    try {
      const dataUrl = await capturePng();
      const win = window.open('', '_blank', 'width=980,height=700');
      if (!win) throw new Error('popup blocked');
      win.document.write(
        `<html><head><title>রশিদ — পুনর্মিলনী ২০২৬</title></head>` +
        `<body style="margin:0;display:grid;place-items:start center;background:#fff">` +
        `<img src="${dataUrl}" style="width:100%;max-width:900px" onload="setTimeout(function(){window.print();},150)" />` +
        `</body></html>`
      );
      win.document.close();
    } catch (_) {
      setErr('প্রিন্ট উইন্ডো খোলা যায়নি — ব্রাউজারের পপ-আপ অনুমতি দিন');
    } finally { setBusy(''); }
  };

  const fitRef = useRef(null);
  const wrapRef = useRef(null);
  const refit = useCallback(() => {
    const wrap = wrapRef.current;
    const fit = fitRef.current;
    if (!wrap || !fit) return;
    const available = wrap.clientWidth;
    const scale = Math.min(1, available / 1160);
    fit.style.setProperty('--pmf-scale', String(scale));
    wrap.style.height = `${fit.offsetHeight * scale}px`;
    fit.style.marginLeft = `${Math.max(0, (available - 1160 * scale) / 2)}px`;
  }, []);
  useEffect(() => {
    refit();
    window.addEventListener('resize', refit);
    const t = setInterval(refit, 800);
    return () => { window.removeEventListener('resize', refit); clearInterval(t); };
  }, [refit]);

  return (
    <div className="pmf-scope" style={{ background: 'transparent' }}>
      {/* Two separate actions — both output the card exactly as seen on screen */}
      <div className="pmf-hide-print" style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center', paddingBottom: 18 }}>
        <button type="button" onClick={downloadPdf} disabled={!!busy} className="btn btn-lg btn-primary">
          {busy === 'pdf' ? 'তৈরি হচ্ছে…' : '📄 PDF ডাউনলোড'}
        </button>
        <button type="button" onClick={printCard} disabled={!!busy} className="btn btn-lg btn-gold">
          {busy === 'print' ? 'তৈরি হচ্ছে…' : '🖨️ প্রিন্ট করুন'}
        </button>
      </div>
      {err && <p className="pmf-hide-print" style={{ textAlign: 'center', color: '#dc2626', fontSize: 14, marginTop: -6, paddingBottom: 10 }}>{err}</p>}

      <main className="print-area" style={{ padding: 0 }}>
        <div ref={wrapRef} className="pmf-wrap" style={{ overflow: 'hidden' }}>
          <div ref={fitRef} className="pmf-fit">
            <section ref={sheetRef} className="sheet" style={{ minHeight: 0, background: 'linear-gradient(#fffde6 0 46%, #e5f8ff 46% 100%)' }}>
              <div className="inner-frame" style={{ minHeight: 0, padding: '6px 18px 14px' }}>
                <section className="receipt-slip">
                  <header className="receipt-header">
                    <div className={`school-seal small ${logo ? 'has-logo' : ''}`} aria-hidden="true">
                      {logo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={logo} alt="স্কুল লোগো" className="seal-img" />
                      ) : (
                        <>
                          <span className="seal-ring">বয়ড়া ইসরাইল আহমদ উচ্চ বিদ্যালয়</span>
                          <span className="sun"></span>
                          <span className="book"></span>
                          <span className="seal-footer">সরিষাবাড়ী, জামালপুর</span>
                        </>
                      )}
                    </div>

                    <div className="title-block small-title">
                      <h2>বয়ড়া ইসরাইল আহমদ উচ্চ বিদ্যালয়</h2>
                      <p className="location">সরিষাবাড়ী, জামালপুর</p>
                      <div className="event-title small-event">পুনর্মিলনী ২০২৬</div>
                      <div className="event-date small-date">২৭ নভেম্বর ২০২৬ খ্রি.</div>
                    </div>

                    <div className="jubilee-badge small-badge" aria-hidden="true">
                      <span className="badge-top">বয়ড়া ইসরাইল আহমদ উচ্চ বিদ্যালয়</span>
                      <strong>৫৫</strong>
                      <span className="badge-mid">পুনর্মিলনী</span>
                      <span className="badge-year">২০২৬</span>
                    </div>
                  </header>

                  <div className="receipt-body">
                    <div className="form-meta receipt-meta">
                      <label>ফরম নং- <input className="line-input short" readOnly value={formNo} /></label>
                    </div>

                    <div className="row name-row">
                      <label>নাম :</label>
                      <input className="dot-input grow" readOnly value={name} />
                      <label>ব্যাচ :</label>
                      <input className="dot-input batch" readOnly value={String(batch || '')} />
                    </div>

                    <div className="row receipt-money-row">
                      <label>অংশগ্রহণকারী :</label>
                      <input className="dot-input mini" readOnly value={String(totalPeople)} />
                      <span>জন, টাকার পরিমাণ :</span>
                      <input className="dot-input amount-slip" readOnly value={amountText} />
                    </div>

                    <div className="row receipt-money-row">
                      <label>জমা রশিদ নং :</label>
                      <input className="dot-input receipt-no" readOnly value={transactionId} />
                      <label>রেজিস্ট্রেশন আইডি নম্বর :</label>
                      <input className="dot-input reg-slip" readOnly value={displayRegId} />
                    </div>

                    <div className="signature-row">
                      <span>তারিখ-</span>
                      <span>নিবন্ধকের স্বাক্ষর</span>
                    </div>

                    <div className="size-row slip-size-row">
                      <span>টি-শার্ট সাইজ-</span>
                      <div className="sizes slip-sizes">
                        {SIZES.map((s) => (
                          <button key={s} type="button" className={tshirtSize === s ? 'selected' : ''} tabIndex={-1}>{s}</button>
                        ))}
                      </div>
                    </div>

                    {guests.length > 0 && (
                      <div className="slip-guests">
                        <div className="slip-guests-title">সকল অংশগ্রহণকারীর টি-শার্ট সাইজ:</div>
                        <ol className="slip-guests-list">
                          <li><b>{name || 'নিবন্ধনকারী'}</b> — {tshirtSize || '—'}</li>
                          {guests.map((g, i) => (
                            <li key={i}>
                              {g.name || `অতিথি ${i + 1}`}
                              {g.relation ? ` (${g.relation})` : ''} — {g.tshirtSize || '—'}
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}
                  </div>

                  <footer className="slip-note">বি.দ্র. এই অংশটি জমা দিয়ে টি-শার্ট ও কুপন সংগ্রহ করতে হবে।</footer>
                </section>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
