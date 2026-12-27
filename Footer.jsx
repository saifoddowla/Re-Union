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

        <div className="mt-14 space-y-4 border-t border-white/10 pt-6 text-center">
          <p className="text-xs text-white/50">
            © {toBn(2026)} {SITE.schoolName} পুনর্মিলনী। সর্বস্বত্ব সংরক্ষিত।
          </p>

          {/* Developer / maintainer credit + clickable WhatsApp & call */}
          <div className="flex flex-col items-center justify-center gap-x-3 gap-y-2.5 text-xs text-white/55 sm:flex-row sm:flex-wrap">
            <span>
              ডেভেলপ ও রক্ষণাবেক্ষণ&nbsp;:&nbsp;
              <span className="font-medium text-white/80">মোহাম্মদ সাইফোদ্দৌলা</span>
              <span className="mx-1.5 text-white/30">|</span>
              <span className="font-medium text-white/80">M. A. Hasib</span>
            </span>

            <span className="inline-flex items-center gap-2">
              {/* WhatsApp button — looks tappable, opens WhatsApp chat */}
              <a
                href="https://wa.me/8801326355865"
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp-এ মেসেজ দিন 01326355865"
                title="WhatsApp-এ মেসেজ দিন"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-3.5 py-1.5 text-xs font-semibold text-white shadow-soft transition-transform hover:scale-[1.03] hover:bg-[#20bd5a] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>WhatsApp</span>
                <span className="font-mono tracking-tight">01326355865</span>
              </a>
              {/* Direct call */}
              <a
                href="tel:+8801326355865"
                aria-label="সরাসরি কল করুন 01326355865"
                title="সরাসরি কল করুন"
                className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white/80 ring-1 ring-white/20 transition-colors hover:bg-white/20 hover:text-white"
              >
                <span aria-hidden>📞</span> কল
              </a>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

// Official WhatsApp glyph (inline so the button stays crisp on the dark footer).
function WhatsAppIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden focusable="false">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.71.306 1.263.489 1.694.625.712.227 1.36.195 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.548 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}
