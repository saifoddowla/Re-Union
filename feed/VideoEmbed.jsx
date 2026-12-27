'use client';

import { videoEmbedUrl } from '@/lib/feedHelpers';

// Renders parsed video links: YouTube/Vimeo as responsive iframes, anything
// else as a tidy outbound link card.
export default function VideoEmbed({ videos = [] }) {
  const items = videos.filter((v) => v && v.url);
  if (items.length === 0) return null;

  return (
    <div className="space-y-3">
      {items.map((v, i) => {
        const src = videoEmbedUrl(v);
        if (src) {
          return (
            <div key={i} className="aspect-video overflow-hidden rounded-2xl border border-hairline bg-black">
              <iframe
                src={src}
                title={`ভিডিও ${i + 1}`}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full"
              />
            </div>
          );
        }
        return (
          <a
            key={i}
            href={v.url}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="flex items-center gap-3 rounded-2xl border border-hairline bg-white px-4 py-3 text-sm text-forest-700 transition-colors hover:bg-forest-50"
          >
            <span className="text-lg">🔗</span>
            <span className="truncate">{v.url}</span>
          </a>
        );
      })}
    </div>
  );
}
