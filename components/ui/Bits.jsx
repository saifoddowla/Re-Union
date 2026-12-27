import { STATUS_LABELS } from '@/lib/site';
import { toBn } from '@/lib/format';

export function Badge({ children, tone = 'forest', className = '' }) {
  const tones = {
    forest: 'bg-forest-50 text-forest-700',
    gold: 'bg-gold-50 text-gold-700',
    red: 'bg-red-50 text-red-700',
    blue: 'bg-sky-50 text-sky-700',
    slate: 'bg-slate-100 text-slate-600',
  };
  return <span className={`chip ${tones[tone]} ${className}`}>{children}</span>;
}

const STATUS_TONE = { pending: 'gold', approved: 'forest', rejected: 'red', verified: 'forest', unverified: 'slate' };

export function StatusBadge({ status }) {
  return (
    <Badge tone={STATUS_TONE[status] || 'slate'}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {STATUS_LABELS[status] || status}
    </Badge>
  );
}

export function ProgressBar({ value = 0, tone = 'forest' }) {
  const colors = { forest: 'bg-forest-500', gold: 'bg-gold-300' };
  return (
    <div className="flex items-center gap-2">
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-forest-50">
        <div className={`h-full rounded-full ${colors[tone]} transition-all duration-700 ease-expo`} style={{ width: `${Math.min(value, 100)}%` }} />
      </div>
      <span className="w-10 text-right text-xs font-semibold text-ink-muted">{toBn(value)}%</span>
    </div>
  );
}

export function Spinner({ className = '' }) {
  return (
    <span className={`inline-block h-5 w-5 animate-spin rounded-full border-2 border-forest-200 border-t-forest-600 ${className}`} />
  );
}

export function EmptyState({ icon = '📭', title = 'কোনো তথ্য নেই', subtitle }) {
  return (
    <div className="card flex flex-col items-center justify-center gap-2 px-6 py-16 text-center">
      <div className="text-4xl opacity-70">{icon}</div>
      <p className="font-display text-lg font-semibold text-ink">{title}</p>
      {subtitle && <p className="max-w-sm text-sm text-ink-muted">{subtitle}</p>}
    </div>
  );
}

export function Alert({ tone = 'forest', children }) {
  const tones = {
    forest: 'border-forest-200 bg-forest-50 text-forest-800',
    gold: 'border-gold-200 bg-gold-50 text-gold-700',
    red: 'border-red-200 bg-red-50 text-red-700',
  };
  return <div className={`rounded-2xl border px-4 py-3 text-sm ${tones[tone]}`}>{children}</div>;
}

// Page navigation for any list the API serves with { meta: { total, page, limit } }.
// Renders nothing when everything already fits on one page, so it is safe to drop
// under a list that may be short.
export function Pagination({ meta, page, onPage, className = '' }) {
  const total = Number(meta?.total || 0);
  const limit = Number(meta?.limit) || 20;
  const pages = Math.max(1, Math.ceil(total / limit));
  if (pages <= 1) return null;

  const current = Math.min(Math.max(1, Number(page) || 1), pages);
  const from = (current - 1) * limit + 1;
  const to = Math.min(current * limit, total);

  // A sliding window of at most five page numbers, clamped to the real range.
  const start = Math.max(1, Math.min(current - 2, pages - 4));
  const nums = [];
  for (let p = start; p < start + 5 && p <= pages; p += 1) nums.push(p);

  const btn = 'min-w-[36px] rounded-lg border px-2.5 py-1.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-40';

  return (
    <div className={`mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-4 ${className}`}>
      <p className="text-xs text-ink-muted">
        {toBn(total)} টির মধ্যে {toBn(from)}–{toBn(to)} নং দেখানো হচ্ছে
      </p>
      <div className="flex items-center gap-1.5">
        <button type="button" className={`${btn} border-hairline text-ink-soft hover:bg-forest-50`} onClick={() => onPage(current - 1)} disabled={current === 1}>← আগের</button>
        {start > 1 && <span className="px-1 text-xs text-ink-muted">…</span>}
        {nums.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPage(p)}
            aria-current={p === current ? 'page' : undefined}
            className={`${btn} ${p === current ? 'border-forest-600 bg-forest-600 text-white' : 'border-hairline text-ink-soft hover:bg-forest-50'}`}
          >
            {toBn(p)}
          </button>
        ))}
        {start + 5 <= pages && <span className="px-1 text-xs text-ink-muted">…</span>}
        <button type="button" className={`${btn} border-hairline text-ink-soft hover:bg-forest-50`} onClick={() => onPage(current + 1)} disabled={current === pages}>পরের →</button>
      </div>
    </div>
  );
}
