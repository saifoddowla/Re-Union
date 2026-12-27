'use client';

import Link from 'next/link';
import Reveal from '../ui/Reveal';
import { IncomeSourcePie, MonthlyRegLine } from '../charts/Charts';
import useFetch from '@/lib/useFetch';
import { bnTaka } from '@/lib/format';

function MoneyCard({ label, value, accent }) {
  const styles = {
    green: 'bg-forest-50 text-forest-600 border-forest-100',
    orange: 'bg-orange-50 text-orange-600 border-orange-100',
    indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
  };
  return (
    <div className={`rounded-2xl border p-6 shadow-soft ${styles[accent]}`}>
      <div className="font-display text-3xl font-bold tracking-tight">{bnTaka(value)}</div>
      <div className="mt-1 text-sm font-medium text-ink-muted">{label}</div>
    </div>
  );
}

export default function FinanceSnapshot({ showLink = true }) {
  const { data: fin } = useFetch('/stats/finance-summary');
  const { data: monthly } = useFetch('/stats/monthly-registrations');
  const f = fin || { totalCollection: 0, totalExpense: 0, currentBalance: 0, incomeSources: [] };
  // Real data only — no demo/mock placeholder.
  const monthlyData = monthly || [];

  return (
    <section className="bg-white py-16 sm:py-20 lg:py-24">
      <div className="container-px">
        <Reveal className="mb-10">
          <h2 className="font-display text-3xl font-bold text-forest-700 sm:text-4xl">আর্থিক সংক্ষেপ</h2>
          <span className="mt-3 block h-1 w-16 rounded-full bg-gold-300" />
        </Reveal>

        <div className="grid gap-5 sm:grid-cols-3">
          <Reveal><MoneyCard label="মোট সংগ্রহ" value={f.totalCollection} accent="green" /></Reveal>
          <Reveal delay={90}><MoneyCard label="মোট ব্যয়" value={f.totalExpense} accent="orange" /></Reveal>
          <Reveal delay={180}><MoneyCard label="বর্তমান ব্যালেন্স" value={f.currentBalance} accent="indigo" /></Reveal>
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <Reveal className="card p-6">
            <h3 className="mb-4 text-lg font-semibold">মাসিক রেজিস্ট্রেশন</h3>
            {monthlyData.length ? (
              <MonthlyRegLine data={monthlyData} />
            ) : (
              <p className="grid h-[220px] place-items-center text-sm text-ink-muted">রেজিস্ট্রেশন শুরু হলে এখানে মাসভিত্তিক চিত্র দেখা যাবে।</p>
            )}
          </Reveal>
          <Reveal delay={120} className="card p-6">
            <h3 className="mb-4 text-lg font-semibold">আয়ের উৎস</h3>
            {f.incomeSources?.length && f.incomeSources.some((s) => s.value > 0) ? (
              <IncomeSourcePie data={f.incomeSources} innerRadius={0} outerLabels />
            ) : (
              <p className="grid h-[220px] place-items-center text-sm text-ink-muted">আয় যুক্ত হলে এখানে উৎসভিত্তিক চিত্র দেখা যাবে।</p>
            )}
          </Reveal>
        </div>

        {showLink && (
          <div className="mt-8 text-center">
            <Link href="/financial" className="btn btn-md btn-ghost">বিস্তারিত আর্থিক প্রতিবেদন →</Link>
          </div>
        )}
      </div>
    </section>
  );
}
