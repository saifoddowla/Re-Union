import CountUp from './CountUp';

// Live statistic card. Used on the hero strip and dashboards.
export default function StatCard({ icon, label, value, suffix = '', format = 'number', accent = 'forest', dark = false }) {
  const accents = {
    forest: 'from-forest-500/15 to-forest-600/5 text-forest-600',
    gold: 'from-gold-300/20 to-gold-500/5 text-gold-600',
    blue: 'from-sky-500/15 to-sky-600/5 text-sky-700',
  };
  return (
    <div
      className={`group relative overflow-hidden rounded-3xl border p-6 transition-all duration-500 ease-expo hover:-translate-y-1 ${
        dark
          ? 'border-white/10 bg-white/[0.06] backdrop-blur-md hover:bg-white/[0.1]'
          : 'border-hairline bg-surface shadow-soft hover:shadow-lift'
      }`}
    >
      <div className={`mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br ${accents[accent]}`}>
        <span className="text-2xl" aria-hidden>{icon}</span>
      </div>
      <div className={`font-display text-3xl font-bold tracking-tight sm:text-[2.1rem] ${dark ? 'text-white' : 'text-ink'}`}>
        <CountUp value={value} format={format} />
        {suffix && <span className="ml-1 text-xl font-semibold text-gold-400">{suffix}</span>}
      </div>
      <div className={`mt-1 text-sm font-medium ${dark ? 'text-white/65' : 'text-ink-muted'}`}>{label}</div>
      <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gold-300/10 blur-2xl transition-opacity duration-500 group-hover:opacity-100 opacity-0" />
    </div>
  );
}
