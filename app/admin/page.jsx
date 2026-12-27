'use client';

import { useState } from 'react';
import DashboardShell from '@/components/dashboard/DashboardShell';
import { StatTile, Panel } from '@/components/dashboard/Bits';
import AlumniCard from '@/components/dashboard/AlumniCard';
import RegistrationsManager from '@/components/dashboard/RegistrationsManager';
import MembersManager from '@/components/dashboard/MembersManager';
import FinanceManager from '@/components/dashboard/FinanceManager';
import SponsorManager from '@/components/dashboard/SponsorManager';
import NoticeManager from '@/components/dashboard/NoticeManager';
import ReportsExport from '@/components/dashboard/ReportsExport';
import {
  CommitteeManager, GalleryManager, VideosManager, MessagesManager, TimelineManager, BatchesManager, ContactInbox, SubscribersInbox, SettingsManager,
} from '@/components/dashboard/managers';
import FeedModeration from '@/components/dashboard/FeedModeration';
import DateVoteSummary from '@/components/dashboard/DateVoteSummary';
import OwnerOversight from '@/components/dashboard/OwnerOversight';
import Guide from '@/components/dashboard/Guide';
import { IncomeExpenseBar } from '@/components/charts/Charts';
import { Spinner } from '@/components/ui/Bits';
import useFetch from '@/lib/useFetch';
import { useSettings } from '@/lib/settings';
import { useAuth } from '@/lib/auth';
import { bnTaka } from '@/lib/format';

const NAV = [
  { key: 'card', label: 'অ্যালামনাই কার্ড', icon: '🪪' },
  { key: 'overview', label: 'ওভারভিউ', icon: '📊' },
  { key: 'registrations', label: 'রেজিস্ট্রেশন', icon: '📋' },
  { key: 'members', label: 'সদস্য', icon: '👥' },
  { key: 'batches', label: 'ব্যাচ', icon: '🎓' },
  { key: 'finance', label: 'আয়-ব্যয়', icon: '💰' },
  { key: 'sponsors', label: 'স্পন্সর', icon: '🤝' },
  { key: 'committee', label: 'কমিটি', icon: '👔' },
  { key: 'messages', label: 'বাণী', icon: '📜' },
  { key: 'gallery', label: 'গ্যালারি', icon: '🖼️' },
  { key: 'videos', label: 'ভিডিও', icon: '🎬' },
  { key: 'timeline', label: 'টাইমলাইন', icon: '🗓️' },
  { key: 'notices', label: 'নোটিশ', icon: '📢' },
  { key: 'contact', label: 'বার্তা', icon: '✉️' },
  { key: 'vote', label: 'তারিখ ভোটিং', icon: '🗳️' },
  { key: 'subscribers', label: 'SMS গ্রাহক', icon: '📱' },
  { key: 'reports', label: 'রিপোর্ট', icon: '📑' },
  { key: 'settings', label: 'সাইট সেটিংস', icon: '⚙️' },
];

export default function AdminDashboard() {
  const [tab, setTab] = useState('overview');
  const { settings } = useSettings();
  const { user } = useAuth();
  const isOwner = user?.role === 'owner';
  const withFeed = settings.featureFeed
    ? [...NAV.slice(0, 14), { key: 'moderation', label: 'কন্টেন্ট মডারেশন', icon: '🛡️' }, ...NAV.slice(14), { key: 'feed', label: 'আড্ডা (ফিড)', icon: '💬', href: '/feed' }]
    : NAV;
  // The secret owner-only oversight tab is added ONLY for the hidden owner, so no
  // other admin ever sees it in the sidebar.
  const nav = [
    { key: 'guide', label: 'সহায়িকা / গাইড', icon: '📖' },
    ...(isOwner ? [{ key: 'oversight', label: 'মালিক নজরদারি', icon: '🕵️' }] : []),
    ...withFeed,
  ];
  return (
    <DashboardShell minRole="admin" title="প্রশাসক প্যানেল" nav={nav} active={tab} onSelect={setTab}>
      {tab === 'guide' && <Guide role="admin" />}
      {tab === 'oversight' && isOwner && <OwnerOversight />}
      {tab === 'card' && <AlumniCard />}
      {tab === 'overview' && <Overview />}
      {tab === 'registrations' && <RegistrationsManager />}
      {tab === 'members' && <MembersManager />}
      {tab === 'batches' && <BatchesManager />}
      {tab === 'finance' && <FinanceManager />}
      {tab === 'sponsors' && <SponsorManager />}
      {tab === 'committee' && <CommitteeManager />}
      {tab === 'messages' && <MessagesManager />}
      {tab === 'gallery' && <GalleryManager />}
      {tab === 'videos' && <VideosManager />}
      {tab === 'timeline' && <TimelineManager />}
      {tab === 'notices' && <NoticeManager />}
      {tab === 'contact' && <ContactInbox />}
      {tab === 'vote' && <DateVoteSummary />}
      {tab === 'subscribers' && <SubscribersInbox />}
      {tab === 'reports' && <ReportsExport />}
      {tab === 'moderation' && <FeedModeration />}
      {tab === 'settings' && <SettingsManager />}
    </DashboardShell>
  );
}

function Overview() {
  const { data: summary } = useFetch('/admin/summary');
  const { data: overview, loading } = useFetch('/stats/overview');
  const s = summary || { registrations: {} };
  const o = overview || {};
  if (loading) return <Spinner />;

  return (
    <div className="space-y-6">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile icon="👥" label="মোট সদস্য" value={s.totalMembers || 0} tone="forest" />
        <StatTile icon="📋" label="মোট রেজিস্ট্রেশন" value={o.totalRegistrations || 0} tone="blue" />
        <StatTile icon="💰" label="মোট ফান্ড" value={bnTaka(o.totalFund || 0)} tone="gold" />
        <StatTile icon="💸" label="মোট ব্যয়" value={bnTaka(o.totalExpense || 0)} tone="red" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile icon="⏳" label="অপেক্ষমাণ" value={s.registrations.pending || 0} tone="gold" />
        <StatTile icon="✅" label="অনুমোদিত" value={s.registrations.approved || 0} tone="forest" />
        <StatTile icon="🤝" label="স্পন্সর" value={o.totalSponsors || 0} tone="blue" />
        <StatTile icon="🏦" label="ব্যালেন্স" value={bnTaka(o.currentBalance || 0)} tone="forest" />
      </div>
      <Panel title="আয়-ব্যয় বিশ্লেষণ">
        <IncomeExpenseBar income={o.totalFund || 0} expense={o.totalExpense || 0} balance={o.currentBalance || 0} />
      </Panel>
    </div>
  );
}
