'use client';

import Section from '../ui/Section';
import Reveal from '../ui/Reveal';
import { DonorCard } from '../ui/Cards';
import useFetch from '@/lib/useFetch';

export default function Leaderboard() {
  const { data } = useFetch('/finance/donations');
  const donors = (data || []).slice(0, 6);
  if (!donors.length) return null;

  return (
    <Section eyebrow="ডোনেশন লিডারবোর্ড" title="শীর্ষ দাতাগণ" subtitle="যাঁদের অনুদান এই আয়োজনকে এগিয়ে নিচ্ছে।" center>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {donors.map((d, i) => (
          <Reveal key={d._id} delay={i * 70}><DonorCard donor={d} rank={i} /></Reveal>
        ))}
      </div>
    </Section>
  );
}
