'use client';

import Link from 'next/link';
import Reveal from '../ui/Reveal';
import { useSettings } from '@/lib/settings';
import { toBn } from '@/lib/format';

export default function CTA() {
  const { settings: SITE } = useSettings();
  return (
    <section className="py-16 sm:py-24">
      <div className="container-px">
        <Reveal className="relative overflow-hidden rounded-5xl bg-forest-700 px-8 py-16 text-center text-white shadow-lift sm:px-16">
          <div className="absolute inset-0 bg-mesh-forest opacity-90" aria-hidden />
          <div className="absolute inset-0 texture-dots opacity-20" aria-hidden />
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-gold-400/20 blur-3xl" aria-hidden />

          <div className="relative">
            <h2 className="mx-auto max-w-2xl font-display text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-5xl">
              আসুন, একসাথে পুরনো স্মৃতি ফিরিয়ে আনি
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-white/75">
              রেজিস্ট্রেশন ফি মাত্র ৳{toBn(SITE.registrationFee)} — আজই আপনার আসন নিশ্চিত করুন।
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/registration" className="btn btn-lg btn-gold">এখনই রেজিস্ট্রেশন করুন →</Link>
              <Link href="/about" className="btn btn-lg btn-dark">পুনর্মিলনী সম্পর্কে</Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
