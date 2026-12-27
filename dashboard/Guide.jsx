'use client';

import { useState, useMemo } from 'react';
import { GUIDE_SECTIONS } from '@/lib/guideContent';

// সম্পূর্ণ বাংলা পরিচালনা সহায়িকা — বড় ফন্ট, রেসপন্সিভ, সহজবোধ্য।
// role অনুযায়ী প্রাসঙ্গিক অংশগুলো দেখায় (admin সব, moderator প্রাসঙ্গিক)।
export default function Guide({ role = 'admin' }) {
  const sections = useMemo(() => GUIDE_SECTIONS.filter((s) => s.roles.includes(role)), [role]);
  // Start collapsed — a clean table-of-contents first (esp. on mobile, where
  // opening all 21 sections at once is an overwhelming wall of text). Tap any
  // topic to expand, or use "সব খুলুন".
  const [open, setOpen] = useState(() => new Set());

  const toggle = (id) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });

  const allOpen = open.size === sections.length;
  const setAll = () => setOpen(allOpen ? new Set() : new Set(sections.map((s) => s.id)));

  const jump = (id) => {
    setOpen((prev) => new Set(prev).add(id));
    setTimeout(() => {
      const el = document.getElementById(`guide-${id}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
  };

  const roleLabel = role === 'admin' ? 'প্রশাসক' : 'মডারেটর';

  return (
    <div className="mx-auto max-w-4xl font-sans text-[15px] leading-relaxed text-ink-soft sm:text-lg">
      {/* Header */}
      <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-forest-700 to-forest-900 p-6 text-white shadow-lift sm:p-9">
        <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-gold-200 ring-1 ring-white/15 sm:text-sm">
          📖 {roleLabel} সহায়িকা
        </div>
        <h1 className="font-display text-2xl font-bold leading-tight text-white sm:text-4xl">
          পুরো ওয়েবসাইট নিজেই পরিচালনা করুন
        </h1>
        <p className="mt-3 max-w-2xl text-base text-forest-50/85 sm:text-lg">
          এই সহায়িকা ধাপে ধাপে সবকিছু বুঝিয়ে দেবে — কোনো ডেভেলপার বা কারিগরি জ্ঞান লাগবে না।
          যেকোনো অংশে ক্লিক করে পড়ুন, তারপর নিজেই কাজ করুন।
        </p>
      </div>

      {/* Table of contents */}
      <div className="mt-6 rounded-3xl border border-hairline bg-surface p-5 shadow-soft sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold text-ink">📑 বিষয়সূচি</h2>
          <button
            onClick={setAll}
            className="rounded-full border border-hairline px-4 py-1.5 text-sm font-semibold text-forest-700 transition-colors hover:bg-canvas"
          >
            {allOpen ? 'সব বন্ধ করুন' : 'সব খুলুন'}
          </button>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {sections.map((s, i) => (
            <button
              key={s.id}
              onClick={() => jump(s.id)}
              className="flex items-center gap-3 rounded-2xl border border-hairline bg-canvas/50 px-4 py-3 text-left transition-colors hover:border-forest-300 hover:bg-forest-50/50"
            >
              <span className="text-2xl">{s.icon}</span>
              <span className="min-w-0">
                <span className="text-xs font-semibold text-ink-faint">{toBnNum(i + 1)}</span>
                <span className="block truncate font-semibold text-ink">{s.title}</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Sections */}
      <div className="mt-6 space-y-4">
        {sections.map((s) => {
          const isOpen = open.has(s.id);
          return (
            <section key={s.id} id={`guide-${s.id}`} className="scroll-mt-24 overflow-hidden rounded-3xl border border-hairline bg-surface shadow-soft">
              <button
                onClick={() => toggle(s.id)}
                className="flex w-full items-center gap-3 px-4 py-4 text-left sm:gap-4 sm:px-7 sm:py-5"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-forest-50 text-xl sm:h-12 sm:w-12 sm:text-2xl">{s.icon}</span>
                <span className="min-w-0 flex-1 font-display text-base font-bold leading-snug text-ink sm:text-2xl">{s.title}</span>
                <span className={`shrink-0 text-2xl text-forest-500 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}>⌄</span>
              </button>

              {isOpen && (
                <div className="border-t border-hairline px-4 py-5 sm:px-7 sm:py-6">
                  <p className="text-ink-soft">{s.intro}</p>

                  {s.steps?.length > 0 && (
                    <div className="mt-5">
                      <h3 className="mb-3 font-display text-lg font-bold text-forest-700">📝 যেভাবে করবেন</h3>
                      <ol className="space-y-3">
                        {s.steps.map((step, i) => (
                          <li key={i} className="flex gap-3">
                            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-forest-600 text-sm font-bold text-white">{toBnNum(i + 1)}</span>
                            <span className="pt-0.5">{step}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}

                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    {s.dos?.length > 0 && (
                      <div className="rounded-2xl border border-forest-200 bg-forest-50/60 p-4">
                        <h4 className="mb-2 font-bold text-forest-700">✅ করণীয়</h4>
                        <ul className="space-y-2">
                          {s.dos.map((d, i) => <li key={i} className="flex gap-2"><span className="text-forest-600">•</span><span>{d}</span></li>)}
                        </ul>
                      </div>
                    )}
                    {s.donts?.length > 0 && (
                      <div className="rounded-2xl border border-red-200 bg-red-50/60 p-4">
                        <h4 className="mb-2 font-bold text-red-600">⛔ যা করবেন না</h4>
                        <ul className="space-y-2">
                          {s.donts.map((d, i) => <li key={i} className="flex gap-2"><span className="text-red-500">•</span><span>{d}</span></li>)}
                        </ul>
                      </div>
                    )}
                  </div>

                  {s.tips?.length > 0 && (
                    <div className="mt-4 rounded-2xl border border-gold-200 bg-gold-50/70 p-4">
                      <h4 className="mb-2 font-bold text-gold-700">💡 পরামর্শ</h4>
                      <ul className="space-y-2">
                        {s.tips.map((t, i) => <li key={i} className="flex gap-2"><span className="text-gold-500">•</span><span className="text-ink-soft">{t}</span></li>)}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* Footer note + back to top */}
      <div className="mt-8 rounded-3xl border border-dashed border-forest-200 bg-forest-50/40 p-6 text-center">
        <p className="text-ink-soft">
          আরও সাহায্য দরকার? এই সহায়িকা যেকোনো সময় মেনু থেকে আবার দেখতে পারবেন। 🌿
        </p>
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="btn btn-md btn-ghost mt-4"
        >
          ↑ উপরে ফিরে যান
        </button>
      </div>
    </div>
  );
}

// ছোট সাহায্যকারী — ল্যাটিন সংখ্যা → বাংলা সংখ্যা
function toBnNum(n) {
  return String(n).replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);
}
