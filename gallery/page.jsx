'use client';

import { useState } from 'react';
import SiteShell from '@/components/SiteShell';
import PageHero from '@/components/ui/PageHero';
import Section from '@/components/ui/Section';
import Reveal from '@/components/ui/Reveal';
import { EmptyState, Spinner } from '@/components/ui/Bits';
import useFetch from '@/lib/useFetch';

const CATS = [
  { key: 'all', label: 'সব' },
  { key: 'old', label: 'পুরাতন স্মৃতি' },
  { key: 'school', label: 'বিদ্যালয় জীবন' },
  { key: 'preparation', label: 'প্রস্তুতি' },
  { key: 'day', label: 'পুনর্মিলনী দিবস' },
];

function ytId(url) {
  const m = String(url || '').match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  return m ? m[1] : null;
}

export default function GalleryPage() {
  const { data, loading } = useFetch('/gallery');
  const { data: videosData } = useFetch('/videos');
  const items = data || [];
  const videos = (videosData || []).filter((v) => ytId(v.youtubeUrl)).slice(0, 3);
  const [cat, setCat] = useState('all');
  const [lightbox, setLightbox] = useState(null);
  const filtered = cat === 'all' ? items : items.filter((i) => i.category === cat);

  return (
    <SiteShell>
      <PageHero eyebrow="গ্যালারি" title="স্মৃতির অ্যালবাম" subtitle="পুরাতন দিনের ছবি, বিদ্যালয় জীবন ও পুনর্মিলনীর প্রস্তুতি।" />
      <Section>
        <div className="mb-8 flex flex-wrap justify-center gap-2">
          {CATS.map((c) => (
            <button key={c.key} onClick={() => setCat(c.key)}
              className={`btn btn-md ${cat === c.key ? 'btn-primary' : 'btn-ghost'}`}>
              {c.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="py-20 text-center"><Spinner /></div>
        ) : !filtered.length ? (
          <EmptyState icon="📷" title="এই বিভাগে কোনো ছবি নেই" />
        ) : (
          <div className="columns-1 gap-5 sm:columns-2 lg:columns-3 [&>*]:mb-5">
            {filtered.map((item, i) => {
              const vid = item.type === 'video' ? ytId(item.url) : null;
              const thumb = item.type === 'video' ? (item.thumbnail || (vid ? `https://img.youtube.com/vi/${vid}/hqdefault.jpg` : '')) : item.url;
              return (
                <Reveal key={item._id} delay={(i % 6) * 50}>
                  <button onClick={() => setLightbox(item)} className="group relative block w-full overflow-hidden rounded-3xl shadow-soft">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={thumb} alt={item.title || 'গ্যালারি'} className="w-full transition-transform duration-700 ease-expo group-hover:scale-105" loading="lazy" />
                    <span className="absolute inset-0 bg-gradient-to-t from-forest-900/70 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                    {item.type === 'video' && (
                      <span className="absolute inset-0 grid place-items-center">
                        <span className="grid h-14 w-14 place-items-center rounded-full bg-white/90 text-2xl text-forest-700 shadow-lift">▶</span>
                      </span>
                    )}
                    {item.title && <span className="absolute bottom-4 left-4 right-4 text-left text-sm font-medium text-white opacity-0 transition-opacity duration-500 group-hover:opacity-100">{item.title}</span>}
                  </button>
                </Reveal>
              );
            })}
          </div>
        )}
      </Section>

      {/* Featured YouTube videos — up to 3, managed from admin/moderator panel */}
      {videos.length > 0 && (
        <Section eyebrow="ভিডিও" title="ভিডিও গ্যালারি" subtitle="পুনর্মিলনী ও বিদ্যালয়ের ভিডিও।" center className="bg-white">
          <div className="grid gap-6 md:grid-cols-3">
            {videos.map((v) => (
              <Reveal key={v._id} className="overflow-hidden rounded-3xl shadow-soft ring-1 ring-hairline">
                <div className="aspect-video w-full">
                  <iframe
                    className="h-full w-full"
                    src={`https://www.youtube.com/embed/${ytId(v.youtubeUrl)}`}
                    title={v.title || 'ভিডিও'}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    loading="lazy"
                  />
                </div>
                {v.title && <p className="bg-white px-3 py-2.5 text-center text-sm font-medium text-ink-soft">{v.title}</p>}
              </Reveal>
            ))}
          </div>
        </Section>
      )}

      {/* Lightbox */}
      {lightbox && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-forest-950/90 p-4 backdrop-blur-sm animate-fade-in" onClick={() => setLightbox(null)}>
          <button className="absolute right-5 top-5 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-2xl text-white ring-1 ring-white/20" aria-label="বন্ধ করুন">×</button>
          <div className="max-h-[88vh] w-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
            {lightbox.type === 'video' && ytId(lightbox.url) ? (
              <div className="aspect-video w-full overflow-hidden rounded-3xl">
                <iframe className="h-full w-full" src={`https://www.youtube.com/embed/${ytId(lightbox.url)}`} title={lightbox.title} allowFullScreen />
              </div>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={lightbox.url} alt={lightbox.title} className="mx-auto max-h-[88vh] rounded-3xl" />
            )}
            {lightbox.title && <p className="mt-4 text-center font-display text-lg text-white">{lightbox.title}</p>}
          </div>
        </div>
      )}
    </SiteShell>
  );
}
