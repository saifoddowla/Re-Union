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
