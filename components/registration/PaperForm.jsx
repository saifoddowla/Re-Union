'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Alert, Spinner } from '@/components/ui/Bits';
import api, { apiError } from '@/lib/api';
import DateVoteWidget from '@/components/DateVoteWidget';

/* পুনর্মিলনী রেজিস্ট্রেশন ফরম — client-supplied paper design, ported 1:1 from
   punormiloni-form-clone (index.html + main.ts). The markup/classes are kept
   verbatim; behaviour (mirrors, fee calc, single-select, photo preview) is the
   original logic re-expressed as React state, plus a real submission to
   POST /api/registrations. Do not restyle — the design is the client's. */

const BASE_FEE = 1000;
const FAMILY_MEMBER_FEE = 500;
const FREE_AGE_MAX = 4; // ৪ বছর বয়স পর্যন্ত ফ্রি
const SIZES = ['S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL'];
const RELATIONS = ['স্ত্রী', 'স্বামী', 'সন্তান', 'পিতা-মাতা', 'ভাই-বোন', 'আত্মীয়', 'অন্যান্য'];
// Fee for one accompanying attendee — free for children up to FREE_AGE_MAX.
const guestFee = (age) => {
  const n = parseInt(age, 10);
  return Number.isFinite(n) && n >= 0 && n <= FREE_AGE_MAX ? 0 : FAMILY_MEMBER_FEE;
};
const PAY_METHODS = [
  { key: 'bkash', label: 'bKash', cls: 'bkash' },
  { key: 'nagad', label: 'নগদ', cls: 'nagad' },
  { key: 'rocket', label: 'রকেট', cls: 'rocket' },
  { key: 'cash', label: 'নগদ টাকা জমা', cls: 'cash' },
];
const PROFESSIONS = [
  { key: 'student', label: 'শিক্ষার্থী' },
  { key: 'service', label: 'চাকরিজীবী' },
  { key: 'business', label: 'ব্যবসায়ী' },
  { key: 'expat', label: 'প্রবাসী' },
  { key: 'other', label: 'অন্যান্য' },
];

// Bengali → Latin digits helper is defined below (bnToEn); a stable empty guest.
const EMPTY_GUEST = { name: '', age: '', relation: '', tshirtSize: '' };

// School crest — official logo image on the left of the form/receipt.
function SchoolSeal({ small = false }) {
  return (
    <div className={`school-seal ${small ? 'small' : 'seal-left'} has-logo`} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/school-logo.png" alt="স্কুল লোগো" className="seal-img" />
    </div>
  );
}

// 55-year reunion jubilee crest — official badge image on the right.
function JubileeBadge({ small = false }) {
  return (
    <div className={`jubilee-badge has-img ${small ? 'small-badge' : ''}`} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/reunion-badge.png" alt="৫৫ বছর পূর্তি পুনর্মিলনী ২০২৬" className="badge-img" />
    </div>
  );
}

// Bengali → Latin digits (users often type ০-৯ on Bengali keyboards).
const bnToEn = (s = '') => String(s).replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d));

export default function PaperForm() {
  // ── form state ──────────────────────────────────────────
  const [formNo, setFormNo] = useState('');
  const [regId, setRegId] = useState('');
  const [name, setName] = useState('');
  const [batch, setBatch] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [profession, setProfession] = useState('');
  const [currentAddress, setCurrentAddress] = useState('');
  const [permanentAddress, setPermanentAddress] = useState('');
  const [mobile, setMobile] = useState('');
  const [guests, setGuests] = useState([]); // [{ name, age, relation, tshirtSize }]
  const [donation, setDonation] = useState('0');
  const [donationWords, setDonationWords] = useState('');
  const [amountWords, setAmountWords] = useState('');
  const [payMethod, setPayMethod] = useState('');
  const [trxId, setTrxId] = useState('');
  const [size, setSize] = useState('');
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(null);

  // ── fee calculation — base + each guest's age-based fee + donation ──
  const fam = guests.length;
  const don = Math.max(0, parseInt(bnToEn(donation), 10) || 0);
  const totalPeople = 1 + fam;
  const guestFeeTotal = guests.reduce((s, g) => s + guestFee(bnToEn(g.age)), 0);
  const totalAmount = BASE_FEE + guestFeeTotal + don;
  const totalAmountText = `${totalAmount.toLocaleString('en-US')} টাকা`;

  // ── guest list helpers ──────────────────────────────────
  const addGuest = () => setGuests((g) => (g.length >= 50 ? g : [...g, { ...EMPTY_GUEST }]));
  const removeGuest = (i) => setGuests((g) => g.filter((_, idx) => idx !== i));
  const setGuest = (i, key, val) =>
    setGuests((g) => g.map((row, idx) => (idx === i ? { ...row, [key]: val } : row)));

  // ── photo preview ───────────────────────────────────────
  const onPhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    const reader = new FileReader();
    reader.onload = () => setPhotoPreview(String(reader.result));
    reader.readAsDataURL(file);
  };

  // ── scale-to-fit (keeps the 1160px sheet pixel-identical, just scaled) ──
  const fitRef = useRef(null);
  const wrapRef = useRef(null);
  const refit = useCallback(() => {
    const wrap = wrapRef.current;
    const fit = fitRef.current;
    if (!wrap || !fit) return;
    const available = wrap.clientWidth;
    const scale = Math.min(1, available / 1160);
    fit.style.setProperty('--pmf-scale', String(scale));
    // reserve the scaled height so the page doesn't leave a gap
    wrap.style.height = `${fit.offsetHeight * scale}px`;
    fit.style.marginLeft = `${Math.max(0, (available - 1160 * scale) / 2)}px`;
  }, []);
  useEffect(() => {
    refit();
    window.addEventListener('resize', refit);
    const t = setInterval(refit, 800); // fonts/photo load changes height
    return () => { window.removeEventListener('resize', refit); clearInterval(t); };
  }, [refit]);

  // ── submit ──────────────────────────────────────────────
  const submit = async () => {
    setError('');
    const cleanMobile = bnToEn(mobile).replace(/[^\d]/g, '');
    const batchYear = parseInt(bnToEn(batch).replace(/[^\d]/g, ''), 10);

    if (!name.trim()) return setError('নাম লিখুন');
    if (!batchYear || batchYear < 1950 || batchYear > 2035) return setError('ব্যাচ (সাল) সঠিকভাবে লিখুন — যেমন: ২০০৫');
    if (!/^01[3-9]\d{8}$/.test(cleanMobile)) return setError('সঠিক ১১-ডিজিটের মোবাইল নম্বর দিন (যেমন: 01XXXXXXXXX)');
    if (!payMethod) return setError('প্রদানকৃত অর্থ জমার মাধ্যম নির্বাচন করুন (bKash / নগদ / রকেট / নগদ টাকা জমা)');
    if (payMethod !== 'cash' && !trxId.trim()) return setError('ট্রানজেকশন আইডি ও তারিখ লিখুন');

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('name', name.trim());
      fd.append('mobile', cleanMobile);
      fd.append('batch', String(batchYear));
      fd.append('profession', PROFESSIONS.find((p) => p.key === profession)?.label || '');
      fd.append('fatherName', fatherName.trim());
      fd.append('currentAddress', currentAddress.trim());
      fd.append('permanentAddress', permanentAddress.trim());
      fd.append('familyMembers', String(fam));
      // Per-person guest details (name/age/relation/tshirt) as JSON — multipart
      // can only carry strings, so the server JSON.parses this in parseGuests.
      const guestsPayload = guests.map((g) => ({
        name: g.name.trim(),
        age: bnToEn(g.age).replace(/[^\d]/g, ''),
        relation: g.relation,
        tshirtSize: g.tshirtSize,
      }));
      fd.append('guests', JSON.stringify(guestsPayload));
      fd.append('donation', String(don));
      fd.append('donationWords', donationWords.trim());
      fd.append('amountWords', amountWords.trim());
      fd.append('tshirtSize', size);
      fd.append('paymentMethod', payMethod);
      fd.append('transactionId', trxId.trim());
      if (photoFile) fd.append('photo', photoFile);

      const { data } = await api.post('/registrations', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setDone(data);
      setRegId(data?.data?.regCode || String(data?.data?.id || '').slice(-8).toUpperCase());
      setFormNo(data?.data?.formNo || '');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(apiError(err));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setLoading(false);
    }
  };

  const toggleProfession = (key) => setProfession((p) => (p === key ? '' : key));

  return (
    <div className="pmf-scope">
      {/* status banners (site-styled; hidden on print) */}
      <div className="pmf-hide-print mx-auto max-w-3xl space-y-3 px-4 pt-6">
        {error && <Alert tone="red">{error}</Alert>}
        {done && (
          <>
            <Alert tone="forest">
              <strong>রেজিস্ট্রেশন সফল হয়েছে! ✅</strong> {done.message}
              {' '}রেজিস্ট্রেশন আইডি: <strong className="font-mono">{regId}</strong>।
              পেমেন্ট যাচাই ও অনুমোদনের <strong>পরে</strong> স্ট্যাটাস পেজ থেকে আপনার রশিদ (কার্ড)
              ডাউনলোড/প্রিন্ট করতে পারবেন — সেটি জমা দিয়ে টি-শার্ট ও কুপন সংগ্রহ করবেন।
            </Alert>
            <DateVoteWidget mobile={bnToEn(mobile).replace(/[^\d]/g, '')} />
            <p className="text-center text-sm text-ink-muted">
              এখন সময় না থাকলে সমস্যা নেই — পরে যেকোনো সময় উপরের মেনুর{' '}
              <Link href="/vote" className="font-semibold text-forest-700 underline">তারিখ ভোট</Link>{' '}
              পেজ থেকে ভোট দিতে পারবেন।
            </p>
          </>
        )}
      </div>

      <main className="print-area">
        <div ref={wrapRef} className="pmf-wrap" style={{ overflow: 'hidden' }}>
          <div ref={fitRef} className="pmf-fit">
            <section className="sheet">
              <div className="inner-frame">
                <form className="main-form" id="registrationForm" autoComplete="off" onSubmit={(e) => e.preventDefault()}>
                  <header className="form-header">
                    <SchoolSeal />

                    <div className="title-block">
                      <h1>বয়ড়া ইসরাইল আহমদ উচ্চ বিদ্যালয়</h1>
                      <p className="location">সরিষাবাড়ী, জামালপুর</p>
                      <div className="event-title">পুনর্মিলনী ২০২৬</div>
                      <div className="event-date">২৭ নভেম্বর ২০২৬ খ্রি.</div>
                    </div>

                    <JubileeBadge />

                    <label className="photo-box">
                      <input type="file" accept="image/*" id="photoInput" onChange={onPhoto} />
                      {!photoPreview && <span id="photoLabel">📷 ছবি দিন</span>}
                      {photoPreview && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img id="photoPreview" alt="Uploaded photo preview" src={photoPreview} />
                      )}
                    </label>
                  </header>

                  <div className="form-meta">
                    <label>ফরম নং- <input className="line-input short" value={formNo} readOnly placeholder="অটো" title="জমা দিলে স্বয়ংক্রিয়ভাবে নম্বর পড়বে" /></label>
                    <label className="reg-id">রেজিস্ট্রেশন আইডি : <input className="line-input medium" value={regId} readOnly placeholder="অটো (ব্যাচ-সিরিয়াল)" title="জমা দিলে স্বয়ংক্রিয়ভাবে তৈরি হবে" /></label>
                  </div>

                  <section className="form-card">
                    <div className="row name-row">
                      <label>নাম :</label>
                      <input className="dot-input grow" value={name} onChange={(e) => setName(e.target.value)} />
                      <label>ব্যাচ :</label>
                      <input className="dot-input batch" value={batch} onChange={(e) => setBatch(e.target.value)} />
                    </div>

                    <div className="row">
                      <label>পিতার নাম :</label>
                      <input className="dot-input grow" value={fatherName} onChange={(e) => setFatherName(e.target.value)} />
                    </div>

                    <div className="row profession-row">
                      <label>পেশা :</label>
                      {PROFESSIONS.map((p) => (
                        <label key={p.key} className="check-label">
                          {p.label} <input type="checkbox" name="profession" value={p.key} checked={profession === p.key} onChange={() => toggleProfession(p.key)} />
                        </label>
                      ))}
                    </div>

                    <div className="row two-line-row">
                      <label>বর্তমান ঠিকানা :</label>
                      <textarea className="dot-textarea" rows={2} value={currentAddress} onChange={(e) => setCurrentAddress(e.target.value)}></textarea>
                    </div>

                    <div className="row two-line-row permanent">
                      <label>স্থায়ী ঠিকানা :</label>
                      <textarea className="dot-textarea" rows={2} value={permanentAddress} onChange={(e) => setPermanentAddress(e.target.value)}></textarea>
                      <label className="mobile-label">মোবাইল নম্বর :</label>
                      <input className="dot-input mobile" value={mobile} onChange={(e) => setMobile(e.target.value)} inputMode="numeric" />
                    </div>

                    <p className="fee-note">প্রাক্তন শিক্ষার্থীদের রেজিঃ ফি ১০০০ টাকা এবং প্রত্যেক অংশগ্রহণকারী পরিবারের প্রতিজন ৫০০ টাকা।</p>

                    <div className="row family-row">
                      <label>অংশগ্রহণকারী ফ্যামিলি মেম্বার <span className="small-note">(৪ বছর বয়স পর্যন্ত ফ্রি)</span>-</label>
                      <span>১ +</span>
                      <input id="familyCount" className="dot-input tiny" readOnly value={String(fam)} />
                      <span>জন =</span>
                      <input id="totalPeople" className="dot-input people" readOnly value={String(totalPeople)} />
                      <span>জন।</span>
                      <button type="button" className="guest-add-btn" onClick={addGuest}>➕ সদস্য যোগ করুন</button>
                    </div>

                    {guests.length > 0 && (
                      <div className="guest-list">
                        <div className="guest-head">
                          <span className="guest-idx">#</span>
                          <span className="gh-name">নাম</span>
                          <span className="gh-age">বয়স</span>
                          <span className="gh-rel">সম্পর্ক</span>
                          <span className="gh-size">টি-শার্ট সাইজ</span>
                          <span className="gh-fee">ফি</span>
                          <span className="gh-del"></span>
                        </div>
                        {guests.map((g, i) => {
                          const fee = guestFee(bnToEn(g.age));
                          return (
                            <div className="guest-row" key={i}>
                              <span className="guest-idx">{i + 1}.</span>
                              <input className="dot-input guest-name" placeholder="নাম" value={g.name} onChange={(e) => setGuest(i, 'name', e.target.value)} />
                              <input className="dot-input guest-age" placeholder="বয়স" inputMode="numeric" value={g.age} onChange={(e) => setGuest(i, 'age', e.target.value)} />
                              <select className="guest-select guest-rel" value={g.relation} onChange={(e) => setGuest(i, 'relation', e.target.value)}>
                                <option value="">সম্পর্ক</option>
                                {RELATIONS.map((r) => <option key={r} value={r}>{r}</option>)}
                              </select>
                              <select className="guest-select guest-size" value={g.tshirtSize} onChange={(e) => setGuest(i, 'tshirtSize', e.target.value)}>
                                <option value="">সাইজ</option>
                                {SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
                              </select>
                              <span className={`guest-fee ${fee === 0 ? 'free' : ''}`}>{fee === 0 ? 'ফ্রি' : '৫০০৳'}</span>
                              <button type="button" className="guest-del" onClick={() => removeGuest(i)} aria-label="মুছুন" title="মুছুন">✕</button>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div className="row donation-row">
                      <label className="red-label">বিশেষ অনুদান :</label>
                      <span className="green-label">(অংকে)</span>
                      <input id="donationAmount" type="number" min="0" className="dot-input donation" value={donation} onChange={(e) => setDonation(e.target.value)} />
                      <span className="green-label">কথায় :</span>
                      <input className="dot-input words" value={donationWords} onChange={(e) => setDonationWords(e.target.value)} />
                    </div>

                    <div className="row amount-row">
                      <label>মোট প্রদানকৃত অর্থের পরিমাণ <span>(অংকে)</span> :</label>
                      <input id="totalAmount" className="dot-input amount" readOnly value={totalAmountText} />
                    </div>

                    <div className="row words-row">
                      <label>কথায় :</label>
                      <input className="dot-input grow" value={amountWords} onChange={(e) => setAmountWords(e.target.value)} />
                    </div>

                    <div className="payment-row">
                      <span>প্রদানকৃত অর্থ জমার মাধ্যম :</span>
                      {PAY_METHODS.map((m) => (
                        <button
                          key={m.key}
                          type="button"
                          className={`pay-btn ${m.cls} ${payMethod === m.key ? 'active' : ''}`}
                          onClick={() => setPayMethod(m.key)}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>

                    <div className="contact-line">
                      <span>বিকাশ + নগদ + রকেট <em>(পার্সোনাল)</em> =</span>
                      <strong>01323 864 650</strong>
                    </div>

                    <div className="row trx-row">
                      <label>ট্রানজেকশন আইডি ও তারিখ :</label>
                      <input className="dot-input grow" value={trxId} onChange={(e) => setTrxId(e.target.value)} />
                    </div>

                    <div className="size-row">
                      <span>টি-শার্ট সাইজ-</span>
                      <div className="sizes">
                        {SIZES.map((s) => (
                          <button key={s} type="button" className={size === s ? 'selected' : ''} onClick={() => setSize(s)}>{s}</button>
                        ))}
                      </div>
                    </div>
                  </section>
                </form>

                <div className="cutline"><span>✂</span></div>

                <section className="receipt-slip">
                  <header className="receipt-header">
                    <SchoolSeal small />

                    <div className="title-block small-title">
                      <h2>বয়ড়া ইসরাইল আহমদ উচ্চ বিদ্যালয়</h2>
                      <p className="location">সরিষাবাড়ী, জামালপুর</p>
                      <div className="event-title small-event">পুনর্মিলনী ২০২৬</div>
                      <div className="event-date small-date">২৭ নভেম্বর ২০২৬ খ্রি.</div>
                    </div>

                    <JubileeBadge small />
                  </header>

                  <div className="receipt-body">
                    <div className="form-meta receipt-meta">
                      <label>ফরম নং- <input className="line-input short" readOnly value={formNo} /></label>
                    </div>

                    <div className="row name-row">
                      <label>নাম :</label>
                      <input className="dot-input grow" readOnly value={name} />
                      <label>ব্যাচ :</label>
                      <input className="dot-input batch" readOnly value={batch} />
                    </div>

                    <div className="row receipt-money-row">
                      <label>অংশগ্রহণকারী :</label>
                      <input className="dot-input mini" readOnly value={String(totalPeople)} />
                      <span>জন, টাকার পরিমাণ :</span>
                      <input className="dot-input amount-slip" readOnly value={totalAmountText} />
                    </div>

                    <div className="row receipt-money-row">
                      <label>জমা রশিদ নং :</label>
                      <input className="dot-input receipt-no" readOnly value={trxId} />
                      <label>রেজিস্ট্রেশন আইডি নম্বর :</label>
                      <input className="dot-input reg-slip" readOnly value={regId} />
                    </div>

                    <div className="signature-row">
                      <span>তারিখ-</span>
                      <span>নিবন্ধকের স্বাক্ষর</span>
                    </div>

                    <div className="size-row slip-size-row">
                      <span>টি-শার্ট সাইজ-</span>
                      <div className="sizes slip-sizes">
                        {SIZES.map((s) => (
                          <button key={s} type="button" className={size === s ? 'selected' : ''} onClick={() => setSize(s)}>{s}</button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <footer className="slip-note">বি.দ্র. এই অংশটি জমা দিয়ে টি-শার্ট ও কুপন সংগ্রহ করতে হবে।</footer>
                </section>
              </div>
            </section>
          </div>
        </div>

        {/* actions — part of the page, not the paper; hidden on print.
            Receipt download lives on the STATUS page and unlocks only after
            the payment is verified/approved. */}
        <div className="pmf-actions pmf-hide-print">
          {!done ? (
            <button type="button" onClick={submit} disabled={loading} className="btn btn-lg btn-gold min-w-[260px]">
              {loading ? <Spinner className="border-white/40 border-t-white" /> : 'রেজিস্ট্রেশন জমা দিন →'}
            </button>
          ) : (
            <Link href={`/registration/status?mobile=${bnToEn(mobile).replace(/[^\d]/g, '')}`} className="btn btn-lg btn-gold">স্ট্যাটাস ও রশিদ ডাউনলোড →</Link>
          )}
        </div>
        <p className="pmf-hide-print pb-8 text-center text-sm text-ink-muted">
          পেমেন্ট যাচাই সম্পন্ন হলে <Link href="/registration/status" className="font-semibold text-forest-700 underline">স্ট্যাটাস পেজ</Link> থেকে রশিদ (কার্ড) ডাউনলোড করা যাবে।
        </p>
      </main>
    </div>
  );
}
