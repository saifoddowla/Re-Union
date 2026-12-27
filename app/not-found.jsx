import Link from 'next/link';
import SiteShell from '@/components/SiteShell';

export default function NotFound() {
  return (
    <SiteShell>
      <section className="grid min-h-[70vh] place-items-center px-5 pt-[var(--header-h)]">
        <div className="text-center">
          <p className="font-display text-8xl font-bold text-gradient-forest">৪০৪</p>
          <h1 className="mt-4 font-display text-3xl font-bold text-ink">পৃষ্ঠাটি খুঁজে পাওয়া যায়নি</h1>
          <p className="mt-2 text-ink-muted">আপনি যে পৃষ্ঠাটি খুঁজছেন তা সরিয়ে নেওয়া হয়েছে বা বিদ্যমান নেই।</p>
          <Link href="/" className="btn btn-lg btn-primary mt-8">হোমে ফিরুন</Link>
        </div>
      </section>
    </SiteShell>
  );
}
