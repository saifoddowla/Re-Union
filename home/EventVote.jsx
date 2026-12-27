'use client';

import Section from '../ui/Section';
import Reveal from '../ui/Reveal';
import PublicVoteWidget from '../PublicVoteWidget';

// Homepage OPEN voting section — placed before registration so any visitor
// (member or not, registered or not) can cast one vote and instantly see the
// live results. Nobody sees the tally until they have voted.
export default function EventVote() {
  return (
    <Section
      id="vote"
      eyebrow="মতামত জরিপ"
      title="অনুষ্ঠানের তারিখে ভোট দিন"
      subtitle="আপনার পছন্দের তারিখটি বেছে নিন — সদস্য হোন বা না হোন, রেজিস্ট্রেশন করুন বা না করুন, যে কেউ একটি ভোট দিতে পারবেন। ভোট দেওয়ার সাথে সাথেই লাইভ ফলাফল দেখতে পাবেন।"
    >
      <Reveal>
        <div className="mx-auto max-w-2xl">
          <PublicVoteWidget />
        </div>
      </Reveal>
    </Section>
  );
}
