// Compact green hero used at the top of inner pages.
export default function PageHero({ eyebrow, title, subtitle, children }) {
  return (
    <section className="relative overflow-hidden bg-forest-700 pt-[var(--header-h)] text-white">
      <div className="absolute inset-0 bg-mesh-forest opacity-90" aria-hidden />
      <div className="absolute inset-0 texture-dots opacity-30" aria-hidden />
      <div className="absolute -right-24 top-10 h-72 w-72 rounded-full bg-gold-400/15 blur-3xl" aria-hidden />

      <div className="container-px relative py-16 text-center sm:py-20">
        {eyebrow && (
          <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-gold-200 ring-1 ring-white/15">
            {eyebrow}
          </span>
        )}
        <h1 className="mx-auto max-w-3xl font-display text-4xl font-bold leading-[1.08] text-white sm:text-5xl lg:text-[3.4rem]">
          {title}
        </h1>
        {subtitle && <p className="mx-auto mt-5 max-w-2xl text-lg text-white/75">{subtitle}</p>}
        {children && <div className="mt-8">{children}</div>}
      </div>

      {/* Smooth fade into canvas */}
      <div className="h-10 bg-gradient-to-b from-transparent to-canvas" aria-hidden />
    </section>
  );
}
