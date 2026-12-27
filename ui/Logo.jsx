'use client';

import Link from 'next/link';
import { useSettings } from '@/lib/settings';

// Official site logo: the 55th-reunion crest badge on a clean white ROUND
// background + the site wordmark beside it (পুনর্মিলনী ২০২৬ + school name).
// `compact` (login) shows the badge alone; `variant` tunes the wordmark colours.
// An admin-uploaded logo (settings.logo) overrides the bundled badge asset.
export default function Logo({ variant = 'light', compact = false }) {
  const { settings } = useSettings();
  const dark = variant === 'dark';
  const logoSrc = settings.logo || '/site-logo.png';
  return (
    <Link href="/" className="group inline-flex items-center gap-3" aria-label={settings.siteName}>
      <span
        className={`grid shrink-0 place-items-center overflow-hidden rounded-full bg-white shadow-soft ring-1 ring-black/10 transition-transform duration-300 group-hover:scale-[1.04] ${
          compact ? 'h-24 w-24' : 'h-12 w-12 sm:h-14 sm:w-14'
        }`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoSrc} alt={settings.siteName} className="h-full w-full object-cover" />
      </span>
      {!compact && (
        <span className="leading-tight">
          <span className={`block whitespace-nowrap font-display text-base font-bold tracking-tight sm:text-[17px] ${dark ? 'text-white' : 'text-forest-700'}`}>
            {settings.siteName}
          </span>
          <span className={`block whitespace-nowrap text-[11px] xl:hidden 2xl:block ${dark ? 'text-white/65' : 'text-ink-muted'}`}>
            {settings.schoolName}
          </span>
        </span>
      )}
    </Link>
  );
}
