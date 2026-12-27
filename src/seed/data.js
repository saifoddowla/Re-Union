// Static seed content. Numbers/Bengali text sourced from the reference reunion site,
// but structured for our own schema. Registrations + member users are generated in seed.js.

const batches = [
  { year: 1985, totalMembers: 60, registeredMembers: 32, attendance: 28, representative: { name: 'মোঃ আব্দুল কাদের', mobile: '01711000085' } },
  { year: 1988, totalMembers: 72, registeredMembers: 45, attendance: 38, representative: { name: 'মোঃ শাহজাহান আলী', mobile: '01711000088' } },
  { year: 1990, totalMembers: 85, registeredMembers: 52, attendance: 44, representative: { name: 'মোঃ নুরুল ইসলাম', mobile: '01711000090' } },
  { year: 1992, totalMembers: 90, registeredMembers: 61, attendance: 50, representative: { name: 'মোঃ রফিকুল ইসলাম', mobile: '01711000092' } },
  { year: 1995, totalMembers: 80, registeredMembers: 45, attendance: 40, representative: { name: 'ড. মো. রফিকুল ইসলাম', mobile: '01711000095' } },
  { year: 1998, totalMembers: 95, registeredMembers: 67, attendance: 55, representative: { name: 'ইঞ্জি. মাহবুব আলী', mobile: '01711000098' } },
  { year: 2000, totalMembers: 110, registeredMembers: 78, attendance: 65, representative: { name: 'আমিনুর রহমান', mobile: '01711000200' } },
  { year: 2002, totalMembers: 105, registeredMembers: 72, attendance: 58, representative: { name: 'মোঃ সেলিম রেজা', mobile: '01711000202' } },
  { year: 2005, totalMembers: 98, registeredMembers: 65, attendance: 52, representative: { name: 'মোঃ জহিরুল হক', mobile: '01711000205' } },
  { year: 2008, totalMembers: 88, registeredMembers: 55, attendance: 46, representative: { name: 'মোঃ কামরুল হাসান', mobile: '01711000208' } },
  { year: 2010, totalMembers: 92, registeredMembers: 48, attendance: 40, representative: { name: 'মোঃ তানভীর আহমেদ', mobile: '01711000210' } },
  { year: 2012, totalMembers: 85, registeredMembers: 40, attendance: 33, representative: { name: 'মোঃ সাইফুল ইসলাম', mobile: '01711000212' } },
];

const sponsors = [
  { name: 'আল-আমিন ট্রেডার্স', tier: 'platinum', description: 'সরিষাবাড়ীর শীর্ষস্থানীয় ব্যবসা প্রতিষ্ঠান', amount: 100000, website: 'https://example.com', order: 1, logo: '' },
  { name: 'জামালপুর ইঞ্জিনিয়ারিং', tier: 'platinum', description: 'অবকাঠামো উন্নয়নে অগ্রণী প্রতিষ্ঠান', amount: 80000, website: 'https://example.com', order: 2, logo: '' },
  { name: 'হৃদয় ফার্মেসি', tier: 'gold', description: 'স্বাস্থ্যসেবায় নিবেদিত', amount: 40000, order: 3, logo: '' },
  { name: 'ডিজিটাল বাংলাদেশ IT', tier: 'gold', description: 'তথ্যপ্রযুক্তি সেবাদাতা', amount: 35000, order: 4, logo: '' },
  { name: 'সরিষাবাড়ী মোটরস', tier: 'gold', description: 'যানবাহন ও যন্ত্রাংশ', amount: 30000, order: 5, logo: '' },
  { name: 'নিউ স্টার টেইলার্স', tier: 'silver', description: 'মানসম্পন্ন পোশাক', amount: 15000, order: 6, logo: '' },
  { name: 'বন্ধন স্টুডিও', tier: 'silver', description: 'ফটোগ্রাফি ও ইভেন্ট', amount: 12000, order: 7, logo: '' },
  { name: 'মা ও মণি কনফেকশনারি', tier: 'silver', description: 'মিষ্টি ও বেকারি', amount: 8000, order: 8, logo: '' },
  { name: 'সরিষাবাড়ী প্রেস ক্লাব', tier: 'community', description: 'গণমাধ্যম সহযোগী', amount: 0, order: 9, logo: '' },
  { name: 'স্থানীয় যুব সংঘ', tier: 'community', description: 'স্বেচ্ছাসেবী সহযোগিতা', amount: 0, order: 10, logo: '' },
];

const donations = [
  { donorName: 'ড. মো. রফিকুল ইসলাম', batch: 1995, amount: 25000, message: 'পুনর্মিলনীর সাফল্য কামনা করি', isPublic: true },
  { donorName: 'ইঞ্জি. মাহবুব আলী', batch: 1998, amount: 20000, message: 'সবার সাথে দেখা হবে', isPublic: true },
  { donorName: 'ব্যবসায়ী আমিনুর রহমান', batch: 2000, amount: 15000, message: '', isPublic: true },
  { donorName: 'অধ্যাপক শামসুল হক', batch: 1988, amount: 12000, message: '', isPublic: true },
  { donorName: 'ডা. ফারহানা ইয়াসমিন', batch: 2002, amount: 10000, message: '', isPublic: true },
  { donorName: 'মোঃ জাহিদুল ইসলাম', batch: 1992, amount: 8000, message: '', isPublic: true },
  { donorName: 'নাম প্রকাশে অনিচ্ছুক', batch: 1990, amount: 50000, message: 'সাধারণ তহবিলে অনুদান', isPublic: false },
  { donorName: 'সাধারণ তহবিল সংগ্রহ', batch: null, amount: 68000, message: 'বিভিন্ন শুভানুধ্যায়ী', isPublic: false },
];

const expenses = [
  { title: 'অনুষ্ঠানস্থল ভাড়া (অগ্রিম)', category: 'venue', amount: 120000, voucherNo: 'V-001', date: new Date('2026-05-10') },
  { title: 'খাবার ও আপ্যায়ন (অগ্রিম)', category: 'food', amount: 95000, voucherNo: 'V-002', date: new Date('2026-05-15') },
  { title: 'মঞ্চ ও সজ্জা', category: 'decoration', amount: 45000, voucherNo: 'V-003', date: new Date('2026-05-20') },
  { title: 'ব্যানার, কার্ড ও মুদ্রণ', category: 'printing', amount: 35000, voucherNo: 'V-004', date: new Date('2026-05-25') },
  { title: 'স্মারক ও উপহার সামগ্রী', category: 'others', amount: 18000, voucherNo: 'V-005', date: new Date('2026-05-28') },
  { title: 'বিবিধ পরিচালন ব্যয়', category: 'others', amount: 7000, voucherNo: 'V-006', date: new Date('2026-06-01') },
];

const notices = [
  {
    title: 'রেজিস্ট্রেশনের শেষ তারিখ বর্ধিত',
    body: 'রেজিস্ট্রেশনের শেষ তারিখ ৩০ জুন ২০২৬ পর্যন্ত বাড়ানো হয়েছে। সকল প্রাক্তন শিক্ষার্থীদের দ্রুত রেজিস্ট্রেশন সম্পন্ন করার অনুরোধ জানানো হচ্ছে।',
    category: 'emergency', audience: 'public', authorName: 'সাধারণ সম্পাদক', publishedAt: new Date('2026-06-01'),
  },
  {
    title: 'আয়োজক কমিটির সভার বিজ্ঞপ্তি',
    body: 'আগামী ১৫ জুন ২০২৬ তারিখে স্কুল মিলনায়তনে আয়োজক কমিটির বিশেষ সভা অনুষ্ঠিত হবে। সকল সদস্যকে উপস্থিত থাকার অনুরোধ করা হচ্ছে।',
    category: 'meeting', audience: 'public', authorName: 'আহ্বায়ক', publishedAt: new Date('2026-05-28'),
  },
  {
    title: 'স্পন্সর সংগ্রহ আপডেট',
    body: 'এখন পর্যন্ত ১২টি স্পন্সর প্রতিষ্ঠান থেকে মোট ৳৩,২৫,০০০ সংগ্রহ হয়েছে। আরও স্পন্সর সংগ্রহের কাজ চলছে।',
    category: 'update', audience: 'public', authorName: 'কোষাধ্যক্ষ', publishedAt: new Date('2026-05-20'),
  },
  {
    title: 'সদস্যদের জন্য: ব্যাচ সমন্বয়কারী নির্বাচন',
    body: 'প্রতিটি ব্যাচের জন্য একজন করে সমন্বয়কারী নির্বাচন করা হবে। আগ্রহী সদস্যগণ ব্যাচ প্রতিনিধির সাথে যোগাযোগ করুন।',
    category: 'general', audience: 'member', authorName: 'সাধারণ সম্পাদক', publishedAt: new Date('2026-05-18'),
  },
];

const timeline = [
  { title: 'রেজিস্ট্রেশন শুরু', label: 'মে ২০২৬', description: 'অনলাইনে রেজিস্ট্রেশন প্রক্রিয়া চালু হয়েছে', status: 'done', order: 1 },
  { title: 'স্পন্সর সংগ্রহ', label: 'জুন ২০২৬', description: 'স্থানীয় ব্যবসায়িক প্রতিষ্ঠানের সাথে যোগাযোগ', status: 'done', order: 2 },
  { title: 'কমিটি মিটিং', label: 'জুন ১৫', description: 'চূড়ান্ত প্রস্তুতি সভা', status: 'active', order: 3 },
  { title: 'চূড়ান্ত প্রস্তুতি', label: 'জুলাই ১', description: 'সজ্জা, খাবার ও ব্যবস্থাপনা', status: 'upcoming', order: 4 },
  { title: 'পুনর্মিলনী দিবস', label: 'জুলাই ১৯', description: 'মহা পুনর্মিলনী অনুষ্ঠান', status: 'upcoming', order: 5 },
];

const committee = [
  { name: 'অধ্যক্ষ মোঃ আবুল কালাম আজাদ', role: 'উপদেষ্টা', designation: 'প্রধান শিক্ষক (অব.)', batch: 1980, order: 1 },
  { name: 'আলহাজ্ব মোঃ ইসরাইল আহম্মদ', role: 'উপদেষ্টা', designation: 'প্রতিষ্ঠাতা পরিবার', batch: null, order: 2 },
  { name: 'ড. মো. রফিকুল ইসলাম', role: 'আহ্বায়ক', designation: 'অধ্যাপক, ঢাকা বিশ্ববিদ্যালয়', batch: 1995, order: 3 },
  { name: 'ইঞ্জি. মাহবুব আলী', role: 'সদস্য সচিব', designation: 'নির্বাহী প্রকৌশলী', batch: 1998, order: 4 },
  { name: 'আমিনুর রহমান', role: 'কোষাধ্যক্ষ', designation: 'ব্যবসায়ী', batch: 2000, order: 5 },
  { name: 'মোঃ সেলিম রেজা', role: 'সদস্য', designation: 'ব্যাংক কর্মকর্তা', batch: 2002, order: 6 },
  { name: 'ডা. ফারহানা ইয়াসমিন', role: 'সদস্য', designation: 'চিকিৎসক', batch: 2002, order: 7 },
  { name: 'মোঃ কামরুল হাসান', role: 'সদস্য', designation: 'শিক্ষক', batch: 2008, order: 8 },
];

const gallery = [
  { title: 'বিদ্যালয়ের পুরাতন ভবন', type: 'image', category: 'old', url: 'https://images.unsplash.com/photo-1562774053-701939374585?w=800', order: 1 },
  { title: 'বার্ষিক ক্রীড়া প্রতিযোগিতা', type: 'image', category: 'school', url: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?w=800', order: 2 },
  { title: 'শ্রেণিকক্ষের স্মৃতি', type: 'image', category: 'school', url: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800', order: 3 },
  { title: 'পুনর্মিলনী প্রস্তুতি সভা', type: 'image', category: 'preparation', url: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=800', order: 4 },
  { title: 'মঞ্চ সজ্জার প্রস্তুতি', type: 'image', category: 'preparation', url: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800', order: 5 },
  { title: 'বিদ্যালয় মাঠ', type: 'image', category: 'old', url: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800', order: 6 },
  { title: 'পুনর্মিলনী পরিচিতি ভিডিও', type: 'video', category: 'preparation', url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', thumbnail: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800', order: 7 },
];

const demoAccounts = [
  { name: 'প্রধান প্রশাসক', mobile: '01700000001', password: 'admin1234', role: 'admin', batch: 1990, profession: 'প্রশাসক' },
  { name: 'ব্যাচ মডারেটর', mobile: '01700000002', password: 'mod1234', role: 'moderator', batch: 1998, profession: 'শিক্ষক' },
  { name: 'সদস্য (ডেমো)', mobile: '01700000003', password: 'member1234', role: 'member', batch: 2000, profession: 'প্রকৌশলী' },
];

module.exports = { batches, sponsors, donations, expenses, notices, timeline, committee, gallery, demoAccounts };
