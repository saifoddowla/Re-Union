'use client';

import Link from 'next/link';
import SiteShell from '@/components/SiteShell';
import PageHero from '@/components/ui/PageHero';
import Section from '@/components/ui/Section';
import Reveal from '@/components/ui/Reveal';
import FinanceSnapshot from '@/components/home/FinanceSnapshot';
import { ExpenseHBar, IncomeHBar } from '@/components/charts/Charts';
import { DonorCard } from '@/components/ui/Cards';
import useFetch from '@/lib/useFetch';
import { useAuth } from '@/lib/auth';
import { bnTaka } from '@/lib/format';

export default function FinancialPage() {
  const { user } = useAuth();
  const { data: donors } = useFetch('/finance/donations');
  const { data: report } = useFetch('/finance/report', { enabled: !!user });

  return (
    <SiteShell>
      <PageHero eyebrow="আর্থিক স্বচ্ছতা" title="তহবিলের সম্পূর্ণ হিসাব" subtitle="পুনর্মিলনী ২০২৬-এর প্রতিটি টাকার স্বচ্ছ বিবরণ — জনসাধারণের জন্য উন্মুক্ত।" />

      {/* Same আর্থিক সংক্ষেপ section as the homepage */}
      <FinanceSnapshot showLink={false} />

      {/* Member-gated detail */}
      <Section eyebrow="বিস্তারিত প্রতিবেদন" title="আয় ও ব্যয়ের পূর্ণ বিবরণ" className="bg-white">
        {!user ? (
          <Reveal className="card flex flex-col items-center gap-4 border-dashed py-16 text-center">
            <div className="grid h-16 w-16 place-items-center rounded-full bg-forest-50 text-3xl">🔒</div>
            <h3 className="font-display text-2xl font-bold text-ink">সদস্যদের জন্য বিস্তারিত তথ্য</h3>
            <p className="max-w-md text-ink-muted">ডোনেশন তালিকা, বিস্তারিত আয়-ব্যয় ও ভাউচার দেখতে লগইন করুন।</p>
            <Link href="/login" className="btn btn-md btn-primary">লগইন করুন</Link>
          </Reveal>
        ) : report ? (
          <div className="space-y-6">
            {/* Income — green header */}
            <Reveal className="overflow-hidden rounded-3xl border border-hairline shadow-soft">
              <div className="bg-forest-600 px-6 py-4">
                <h3 className="font-display text-lg font-bold text-white">আয়ের বিস্তারিত</h3>
              </div>
              <div className="grid gap-6 bg-white p-6 lg:grid-cols-2">
                <ul className="divide-y divide-hairline">
                  {Object.entries(report.incomeByCategory).map(([k, v]) => (
                    <li key={k} className="flex items-center justify-between py-3 text-sm">
                      <span className="text-ink-soft">{({ registration: 'রেজিস্ট্রেশন ফি', sponsor: 'স্পন্সর', donation: 'ডোনেশন' })[k]}</span>
                      <span className="font-semibold text-forest-600">{bnTaka(v)}</span>
                    </li>
                  ))}
                </ul>
                <IncomeHBar
                  data={Object.entries(report.incomeByCategory).map(([k, v]) => ({
                    name: ({ registration: 'রেজিস্ট্রেশন ফি', sponsor: 'স্পন্সর', donation: 'ডোনেশন' })[k] || k,
                    value: v,
                  }))}
                />
              </div>
            </Reveal>

            {/* Expense — red header + table + horizontal bar */}
            <Reveal delay={90} className="overflow-hidden rounded-3xl border border-hairline shadow-soft">
              <div className="bg-red-600 px-6 py-4">
                <h3 className="font-display text-lg font-bold text-white">ব্যয়ের বিস্তারিত</h3>
              </div>
              <div className="grid gap-6 bg-white p-6 lg:grid-cols-2">
                <div className="overflow-hidden rounded-2xl border border-hairline">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-canvas text-left text-ink-muted">
                        <th className="px-4 py-3 font-medium">ব্যয়ের ধরন</th>
                        <th className="px-4 py-3 text-right font-medium">পরিমাণ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.expenses.map((e) => (
                        <tr key={e._id} className="border-t border-hairline">
                          <td className="px-4 py-3 text-ink-soft">{e.title}</td>
                          <td className="px-4 py-3 text-right font-semibold text-red-600">{bnTaka(e.amount)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {report.expenses?.length ? (
                  <ExpenseHBar data={report.expenses.map((e) => ({ name: e.title, value: e.amount }))} />
                ) : null}
              </div>
            </Reveal>
          </div>
        ) : null}
      </Section>

      {/* Donors */}
      {donors?.length ? (
        <Section eyebrow="ডোনেশন" title="দাতাগণের তালিকা" center>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {donors.map((d, i) => <Reveal key={d._id} delay={(i % 3) * 70}><DonorCard donor={d} rank={i} /></Reveal>)}
          </div>
        </Section>
      ) : null}
    </SiteShell>
  );
}
