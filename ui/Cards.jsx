import { Badge } from './Bits';
import { TIER_LABELS } from '@/lib/site';
import { bnDate, bnTaka, toBn } from '@/lib/format';

const NOTICE_TONE = { emergency: 'red', meeting: 'blue', update: 'gold', general: 'forest' };
const NOTICE_LABEL = { emergency: 'জরুরি', meeting: 'মিটিং', update: 'আপডেট', general: 'সাধারণ' };

export function NoticeCard({ notice }) {
  return (
    <article className="card card-hover group p-6">
      <div className="mb-3 flex items-center justify-between">
        <Badge tone={NOTICE_TONE[notice.category]}>{NOTICE_LABEL[notice.category] || 'সাধারণ'}</Badge>
        <time className="text-xs text-ink-faint">{bnDate(notice.publishedAt)}</time>
      </div>
      <h3 className="font-display text-lg font-semibold leading-snug text-ink transition-colors group-hover:text-forest-700">
        {notice.title}
      </h3>
      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-muted">{notice.body}</p>
      {notice.authorName && (
        <p className="mt-4 border-t border-hairline pt-3 text-xs font-medium text-ink-faint">— {notice.authorName}</p>
      )}
    </article>
  );
}

const TIER_RING = {
  platinum: 'ring-slate-300 bg-gradient-to-br from-slate-50 to-white',
  gold: 'ring-gold-200 bg-gradient-to-br from-gold-50 to-white',
  silver: 'ring-slate-200 bg-gradient-to-br from-slate-50/70 to-white',
  community: 'ring-forest-100 bg-gradient-to-br from-forest-50 to-white',
};
const TIER_ICON = { platinum: '🏆', gold: '🥇', silver: '🥈', community: '🤝' };

export function SponsorCard({ sponsor }) {
  return (
    <div className={`card-hover rounded-2xl p-5 ring-1 ${TIER_RING[sponsor.tier]}`}>
      <div className="flex items-start gap-4">
        <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-white text-2xl shadow-soft">
          {sponsor.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={sponsor.logo} alt={sponsor.name} className="h-10 w-10 object-contain" />
          ) : (
            <span>{TIER_ICON[sponsor.tier]}</span>
          )}
        </div>
        <div className="min-w-0">
          <h3 className="font-display text-base font-semibold text-ink">{sponsor.name}</h3>
          {sponsor.description && <p className="mt-0.5 text-xs text-ink-muted">{sponsor.description}</p>}
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between gap-2">
        {sponsor.amount > 0 ? (
          <span className="chip bg-forest-100 text-forest-700">অবদান: {bnTaka(sponsor.amount)}</span>
        ) : <span />}
        {sponsor.website && (
          <a href={sponsor.website} target="_blank" rel="noreferrer" className="text-xs font-semibold text-forest-600 hover:text-forest-700">ওয়েবসাইট →</a>
        )}
      </div>
    </div>
  );
}

const MEDAL = ['🥇', '🥈', '🥉'];

export function DonorCard({ donor, rank }) {
  return (
    <div className="card-hover flex items-center gap-4 rounded-3xl border border-hairline bg-surface p-5 shadow-soft">
      <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gold-50 text-2xl">
        {MEDAL[rank] || '🎖️'}
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="truncate font-display font-semibold text-ink">{donor.donorName}</h3>
        {donor.batch && <p className="text-xs text-ink-muted">ব্যাচ: {toBn(donor.batch)}</p>}
      </div>
      <div className="font-display text-lg font-bold text-forest-600">{bnTaka(donor.amount)}</div>
    </div>
  );
}
