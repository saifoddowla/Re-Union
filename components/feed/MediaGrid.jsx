'use client';

// Post image collage (1–10 images). Images are shown IN FULL (object-contain on a
// tinted backdrop) so tall posters / infographics are never cropped. A 5th+ image
// collapses into a "+N" tile. Clicking calls onOpen(index) to open the lightbox.
export default function MediaGrid({ media = [], onOpen }) {
  const items = media.filter((m) => m && m.url);
  if (items.length === 0) return null;

  const open = (i) => () => onOpen && onOpen(i);
  const Img = ({ m, i, className = '' }) => (
    <button type="button" onClick={open(i)} className={`group grid place-items-center overflow-hidden bg-forest-50 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={m.url}
        alt=""
        loading="lazy"
        className="max-h-full max-w-full object-contain transition-transform duration-700 ease-expo group-hover:scale-[1.02]"
      />
    </button>
  );

  const count = items.length;
  const base = 'overflow-hidden rounded-2xl border border-hairline bg-forest-50';

  if (count === 1) {
    return (
      <div className={base}>
        <button type="button" onClick={open(0)} className="group block w-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={items[0].url}
            alt=""
            loading="lazy"
            className="mx-auto max-h-[600px] w-auto max-w-full object-contain"
          />
        </button>
      </div>
    );
  }
  if (count === 2) {
    return (
      <div className={`grid grid-cols-2 gap-1 ${base}`}>
        {items.map((m, i) => <Img key={i} m={m} i={i} className="h-[300px] sm:h-[380px]" />)}
      </div>
    );
  }
  if (count === 3) {
    return (
      <div className={`grid grid-cols-2 gap-1 ${base}`}>
        <Img m={items[0]} i={0} className="row-span-2 h-full min-h-[300px]" />
        <Img m={items[1]} i={1} className="h-[150px] sm:h-[190px]" />
        <Img m={items[2]} i={2} className="h-[150px] sm:h-[190px]" />
      </div>
    );
  }
  // 4+ → 2×2, last tile shows "+N" when there are extras
  const shown = items.slice(0, 4);
  const extra = count - 4;
  return (
    <div className={`grid grid-cols-2 gap-1 ${base}`}>
      {shown.map((m, i) => (
        <div key={i} className="relative h-[180px] sm:h-[220px]">
          <Img m={m} i={i} className="h-full w-full" />
          {i === 3 && extra > 0 && (
            <button
              type="button"
              onClick={open(3)}
              className="absolute inset-0 grid place-items-center bg-forest-950/55 text-2xl font-bold text-white backdrop-blur-[1px]"
            >
              +{extra}
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
