'use client';

import Link from 'next/link';
import Logo from './ui/Logo';
import { NAV } from '@/lib/site';
import { useSettings } from '@/lib/settings';
import { toBn } from '@/lib/format';

export default function Footer() {
  const { settings: SITE } = useSettings();
  return (
    <footer className="relative mt-auto overflow-hidden bg-forest-900 text-white">
      <div className="absolute inset-0 texture-dots opacity-40" aria-hidden />
      <div className="absolute -left-20 top-0 h-64 w-64 rounded-full bg-forest-500/20 blur-3xl" aria-hidden />
      <div className="absolute -right-20 bottom-0 h-64 w-64 rounded-full bg-gold-500/10 blur-3xl" aria-hidden />

      <div className="container-px relative py-16">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand */}
          <div className="lg:col-span-5">
            <Logo variant="dark" />
            <p className="mt-5 max-w-sm font-display text-lg italic text-gold-200/90">“{SITE.slogan}”</p>
            <p className="mt-3 text-sm text-white/60">
              প্রতিষ্ঠা: {toBn(SITE.established)} | {SITE.location}
            </p>
          </div>

          {/* Quick links */}
          <div className="lg:col-span-3">
            <h3 className="mb-4 font-display text-base font-semibold text-gold-200">দ্রুত লিংক</h3>
            <ul className="space-y-2.5 text-sm">
              {NAV.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-white/70 transition-colors hover:text-gold-200">
                    <span className="text-gold-300/70">›</span> {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-4">
            <h3 className="mb-4 font-display text-base font-semibold text-gold-200">যোগাযোগ</h3>
            <ul className="space-y-3 text-sm text-white/75">
              <li className="flex items-start gap-3"><span>📍</span><span>{SITE.address}</span></li>
              <li className="flex items-center gap-3"><span>📞</span><span>{SITE.phone}</span></li>
              <li className="flex items-center gap-3"><span>✉️</span><span>{SITE.email}</span></li>
              <li className="flex items-center gap-3"><span>🌐</span>
                <a href={SITE.facebook} className="transition-colors hover:text-gold-200" target="_blank" rel="noreferrer">Facebook পেজ</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 border-t border-white/10 pt-6 text-center text-xs text-white/50">
          © {toBn(2026)} {SITE.schoolName} পুনর্মিলনী। সর্বস্বত্ব সংরক্ষিত।
        </div>
      </div>
    </footer>
  );
}
