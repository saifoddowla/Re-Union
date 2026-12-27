'use client';

import { useAuth } from '@/lib/auth';
import { useSettings } from '@/lib/settings';
import useFetch from '@/lib/useFetch';
import { toBn } from '@/lib/format';

// Role-wise card identity — the same component renders the badge/chip/colour
// that matches whichever role is logged in.
const ROLE = {
  admin:     { en: 'ADMIN',     bn: 'প্রশাসক',   chip: 'bg-amber-100 text-amber-800',  text: 'text-amber-700',  ring: 'ring-amber-200',  av: 'bg-amber-600' },
  moderator: { en: 'MODERATOR', bn: 'মডারেটর',  chip: 'bg-sky-100 text-sky-800',      text: 'text-sky-700',    ring: 'ring-sky-200',    av: 'bg-sky-700' },
  member:    { en: 'ALUMNI',    bn: 'সদস্য',     chip: 'bg-forest-100 text-forest-700', text: 'text-forest-700', ring: 'ring-forest-100', av: 'bg-forest-600' },
};

// Print only the card (hide the rest of the dashboard) on download.
const PRINT_CSS = `@media print {
  body * { visibility: hidden !important; }
  #alumni-card-print, #alumni-card-print * { visibility: visible !important; }
  #alumni-card-print { position: fixed; top: 24px; left: 24px; right: 24px; }
}`;

// Common notices shown to EVERY logged-in member.
const COMMON_NOTICES = [
  'অনুষ্ঠানের দিন সকাল ৯টার মধ্যে উপস্থিত থাকুন',
  'QR পাস ছাড়া প্রবেশ সম্ভব হবে না',
  'কমিটির সাথে যোগাযোগ রাখুন',
];

export default function AlumniCard() {
  const { user } = useAuth();
  const { settings } = useSettings();
  const { data: notices } = useFetch('/member/notices');
  const u = user || {};
  const r = ROLE[u.role] || ROLE.member;
  const initial = (u.name || '?').trim().charAt(0) || '?';
  const eventYear = (settings.eventDateLabel || '').match(/[০-৯]{4}/)?.[0] || '২০২৬';

  return (
    <div className="mx-auto grid max-w-2xl gap-6">
      <style dangerouslySetInnerHTML={{ __html: PRINT_CSS }} />

      {/* ── Digital role-wise card ── */}
      <div className="overflow-hidden rounded-3xl border border-hairline bg-white shadow-soft">
        <div className="bg-[#C49A2C] px-6 py-4">
          <h3 className="font-display text-lg font-bold text-white">ডিজিটাল অ্যালামনাই কার্ড</h3>
        </div>
        <div className="p-6">
          <div
            id="alumni-card-print"
            className="flex items-center gap-5 rounded-2xl border-2 border-forest-600/30 bg-gradient-to-br from-forest-50/60 to-white p-5"
          >
            <div className={`grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full text-3xl font-bold text-white ring-4 ${r.av} ${r.ring}`}>
              {u.photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={u.photo} alt={u.name} className="h-full w-full object-cover" />
              ) : initial}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="truncate font-display text-xl font-bold text-ink">{u.name || '—'}</h4>
                <span className={`chip ${r.chip}`}>{r.bn}</span>
              </div>
              <p className="mt-0.5 text-sm text-ink-muted">SSC ব্যাচ: {u.batch ? toBn(u.batch) : '—'}</p>
              <p className="mt-0.5 truncate text-sm font-semibold text-gold-700">{settings.schoolName}</p>
              <p className="mt-1 text-xs text-ink-muted">
                {settings.siteName} | ID: <span className="font-mono font-semibold text-forest-700">{u.memberId || '—'}</span>
              </p>
            </div>
            <div className="shrink-0 self-start text-right">
              <p className={`text-sm font-bold tracking-wide ${r.text}`}>{r.en}</p>
              <p className="text-xs text-ink-muted">{eventYear}</p>
            </div>
          </div>

          <button onClick={() => window.print()} className="btn btn-md btn-ghost mt-5 w-full">
            ⬇ কার্ড ডাউনলোড করুন
          </button>
        </div>
      </div>

      {/* ── Member Notice ── */}
      <div className="overflow-hidden rounded-3xl border border-hairline bg-white shadow-soft">
        <div className="bg-forest-700 px-6 py-4">
          <h3 className="font-display text-lg font-bold text-white">সদস্য নোটিশ</h3>
        </div>
        <div className="p-2">
          <ul className="divide-y divide-hairline">
            {COMMON_NOTICES.map((text, i) => (
              <li key={`common-${i}`} className="flex items-start gap-3 px-4 py-3.5">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-gold-400" />
                <span className="text-sm leading-relaxed text-ink-soft">{text}</span>
              </li>
            ))}
            {(notices || []).map((n) => (
              <li key={n._id} className="flex items-start gap-3 px-4 py-3.5">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-forest-600" />
                <span className="text-sm leading-relaxed text-ink-soft">{n.title}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
