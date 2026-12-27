import { toBn } from '@/lib/format';

export function StatTile({ icon, label, value, tone = 'forest' }) {
  const tones = {
    forest: 'bg-forest-50 text-forest-600',
    gold: 'bg-gold-50 text-gold-600',
    red: 'bg-red-50 text-red-600',
    blue: 'bg-sky-50 text-sky-700',
  };
  return (
    <div className="card flex items-center gap-4 p-5">
      <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-2xl ${tones[tone]}`}>{icon}</div>
      <div className="min-w-0">
        <div className="font-display text-2xl font-bold text-ink">{typeof value === 'number' ? toBn(value) : value}</div>
        <div className="text-sm text-ink-muted">{label}</div>
      </div>
    </div>
  );
}

export function Panel({ title, action, children, className = '' }) {
  return (
    <section className={`card overflow-hidden ${className}`}>
      {(title || action) && (
        <div className="flex items-center justify-between gap-3 border-b border-hairline px-6 py-4">
          {title && <h2 className="font-display text-lg font-semibold text-ink">{title}</h2>}
          {action}
        </div>
      )}
      <div className="p-6">{children}</div>
    </section>
  );
}
