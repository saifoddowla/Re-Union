import SiteShell from '@/components/SiteShell';
import Hero from '@/components/home/Hero';
import LiveStats from '@/components/home/LiveStats';
import EventVote from '@/components/home/EventVote';
import LeaderMessages from '@/components/home/LeaderMessages';
import FinanceSnapshot from '@/components/home/FinanceSnapshot';
import BatchSection from '@/components/home/BatchSection';
import Timeline from '@/components/home/Timeline';
import NoticesPreview from '@/components/home/NoticesPreview';
import SponsorsPreview from '@/components/home/SponsorsPreview';
import Leaderboard from '@/components/home/Leaderboard';
import SmsSubscribe from '@/components/home/SmsSubscribe';
import CTA from '@/components/home/CTA';

export default function HomePage() {
  return (
    <SiteShell>
      <Hero />
      <LiveStats />
      <EventVote />
      <LeaderMessages />
      <FinanceSnapshot />
      <BatchSection />
      <Timeline />
      <NoticesPreview />
      <SponsorsPreview />
      <Leaderboard />
      <SmsSubscribe />
      <CTA />
    </SiteShell>
  );
}
