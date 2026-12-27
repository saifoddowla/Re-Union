'use client';

import Section from '../ui/Section';
import Reveal from '../ui/Reveal';
import useFetch from '@/lib/useFetch';

const DOT = {
  done: 'bg-forest-500 text-white',
  active: 'bg-gold-300 text-forest-900 ring-4 ring-gold-300/30',
  upcoming: 'bg-white text-ink-faint ring-1 ring-hairline',
};

export default function Timeline() {
  const { data } = useFetch('/timeline');
  const items = data || [];

  return (
    <Section eyebrow="অনুষ্ঠান টাইমলাইন" title="পথচলার প্রতিটি ধাপ" className="bg-white">
      <div className="relative">
        <div className="absolute left-[19px] top-2 h-[calc(100%-1rem)] w-0.5 bg-gradient-to-b from-forest-300 via-gold-300/50 to-hairline md:left-1/2 md:-translate-x-1/2" aria-hidden />
        <ol className="space-y-8">
          {items.map((item, i) => (
            <Reveal as="li" key={item._id || i} delay={i * 80} className="relative grid gap-4 md:grid-cols-2 md:items-center md:gap-8">
              {/* dot */}
              <span className={`absolute left-0 top-1 z-10 grid h-10 w-10 place-items-center rounded-full text-sm font-bold shadow-soft md:left-1/2 md:-translate-x-1/2 ${DOT[item.status]}`}>
                {item.status === 'done' ? '✓' : ''}
              </span>
              <div className={`pl-14 md:pl-0 ${i % 2 === 0 ? 'md:pr-16 md:text-right' : 'md:order-2 md:pl-16'}`}>
                <span className="eyebrow">{item.label}</span>
                <h3 className="mt-1 font-display text-xl font-semibold text-ink">{item.title}</h3>
                <p className="mt-1 text-sm text-ink-muted">{item.description}</p>
              </div>
              <div className={i % 2 === 0 ? 'hidden md:block' : 'hidden md:order-1 md:block'} />
            </Reveal>
          ))}
        </ol>
      </div>
    </Section>
  );
}
