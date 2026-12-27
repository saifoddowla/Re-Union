'use client';

import { useState } from 'react';
import DashboardShell from '@/components/dashboard/DashboardShell';
import { StatTile, Panel } from '@/components/dashboard/Bits';
import AlumniCard from '@/components/dashboard/AlumniCard';
import RegistrationsManager from '@/components/dashboard/RegistrationsManager';
import NoticeManager from '@/components/dashboard/NoticeManager';
import { VideosManager, MessagesManager, GalleryManager } from '@/components/dashboard/managers';
import { ProgressBar, Spinner, EmptyState } from '@/components/ui/Bits';
import FeedModeration from '@/components/dashboard/FeedModeration';
import DateVoteSummary from '@/components/dashboard/DateVoteSummary';
import Guide from '@/components/dashboard/Guide';
import useFetch from '@/lib/useFetch';
import { useSettings } from '@/lib/settings';
import { toBn } from '@/lib/format';

const NAV = [
  { key: 'card', label: 'অ্যালামনাই কার্ড', icon: '🪪' },
  { key: 'overview', label: 'ওভারভিউ', icon: '📊' },
  { key: 'registrations', label: 'রেজিস্ট্রেশন', icon: '📋' },
  { key: 'batches', label: 'ব্যাচ পরিসংখ্যান', icon: '🎓' },
  { key: 'vote', label: 'তারিখ ভোটিং', icon: '🗳️' },
  { key: 'notices', label: 'নোটিশ', icon: '📢' },
  { key: 'messages', label: 'বাণী', icon: '📜' },
  { key: 'gallery', label: 'গ্যালারি', icon: '🖼️' },
  { key: 'videos', label: 'ভিডিও', icon: '🎬' },
];

export default function ModeratorDashboard() {
  const [tab, setTab] = useState('overview');
  const { settings } = useSettings();
  const withFeed = settings.featureFeed
    ? [...NAV, { key: 'moderation', label: 'কন্টেন্ট মডারেশন', icon: '🛡️' }, { key: 'feed', label: 'আড্ডা (ফিড)', icon: '💬', href: '/feed' }]
    : NAV;
  const nav = [{ key: 'guide', label: 'সহায়িকা / গাইড', icon: '📖' }, ...withFeed];
  return (
    <DashboardShell minRole="moderator" title="মডারেটর প্যানেল" nav={nav} active={tab} onSelect={setTab}>
      {tab === 'guide' && <Guide role="moderator" />}
      {tab === 'card' && <AlumniCard />}
      {tab === 'overview' && <Overview onGo={setTab} />}
      {tab === 'registrations' && <RegistrationsManager />}
      {tab === 'batches' && <Batches />}
      {tab === 'vote' && <DateVoteSummary />}
      {tab === 'notices' && <NoticeManager />}
      {tab === 'messages' && <MessagesManager />}
      {tab === 'gallery' && <GalleryManager />}
      {tab === 'videos' && <VideosManager />}
      {tab === 'moderation' && <FeedModeration />}
    </DashboardShell>
  );
}

function Overview() {
  const { data } = useFetch('/admin/summary');
  const s = data || { registrations: {}, totalMembers: 0 };
  return (
    <div className="space-y-6">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile icon="⏳" label="অপেক্ষমাণ রেজিস্ট্রেশন" value={s.registrations.pending || 0} tone="gold" />
        <StatTile icon="✅" label="অনুমোদিত" value={s.registrations.approved || 0} tone="forest" />
        <StatTile icon="❌" label="বাতিল" value={s.registrations.rejected || 0} tone="red" />
        <StatTile icon="👥" label="মোট সদস্য" value={s.totalMembers} tone="blue" />
      </div>
      <Panel title="দ্রুত নির্দেশনা">
        <p className="text-sm leading-relaxed text-ink-muted">
          অপেক্ষমাণ রেজিস্ট্রেশনগুলো পর্যালোচনা করে পেমেন্ট যাচাই করুন এবং অনুমোদন/বাতিল করুন। অনুমোদনের সাথে সাথে সদস্য আইডি ও QR এন্ট্রি পাস স্বয়ংক্রিয়ভাবে তৈরি হবে।
        </p>
      </Panel>
    </div>
  );
}

function Batches() {
  const { data, loading } = useFetch('/batches');
  const batches = data || [];
  if (loading) return <Spinner />;
  return (
    <Panel title="ব্যাচভিত্তিক পরিসংখ্যান">
      {!batches.length ? <EmptyState title="ব্যাচ তথ্য নেই" /> : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead><tr className="border-b border-hairline text-left text-xs uppercase text-ink-muted">
              <th className="py-3 pr-3">ব্যাচ</th><th className="px-3 py-3">প্রতিনিধি</th><th className="px-3 py-3">সদস্য</th><th className="px-3 py-3">রেজি.</th><th className="py-3 pl-3 w-40">অগ্রগতি</th>
            </tr></thead>
            <tbody>
              {batches.map((b) => (
                <tr key={b._id} className="border-b border-hairline/60 last:border-0">
                  <td className="py-3 pr-3 font-semibold text-forest-700">{toBn(b.year)}</td>
                  <td className="px-3 py-3 text-ink-soft">{b.representative?.name || '—'}</td>
                  <td className="px-3 py-3 text-ink-soft">{toBn(b.totalMembers)}</td>
                  <td className="px-3 py-3 text-ink-soft">{toBn(b.registeredMembers)}</td>
                  <td className="py-3 pl-3"><ProgressBar value={b.progress} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}
