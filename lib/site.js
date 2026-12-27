// Central site configuration & navigation — single source of truth for Bengali labels.

// Default site config — keys MATCH the backend Settings model so the SettingsProvider
// can merge backend values straight over these defaults.
export const SITE = {
  siteName: 'পুনর্মিলনী ২০২৬',
  schoolName: 'বয়ড়া ইসরাইল আহম্মদ উচ্চ বিদ্যালয়',
  schoolShort: 'বি',
  slogan: 'শৈশবের স্মৃতি, আজীবনের বন্ধন',
  established: 1971,
  location: 'সরিষাবাড়ী, জামালপুর',
  logo: '',
  address: 'বয়ড়া, সরিষাবাড়ী, জামালপুর-২০৫০',
  phone: '01712-345678',
  email: 'reunion2026@biahsreunion.com',
  facebook: 'https://facebook.com',
  eventDate: '2026-11-27T10:00:00+06:00',
  eventDateLabel: '২৭ নভেম্বর ২০২৬',
  registrationFee: 1000,
  heroTitleLine1: 'পুনর্মিলনী',
  heroTitleLine2: '২০২৬',
  heroSubtitle: '',
  paymentNumbers: { bkash: '01712-345678', nagad: '01712-345678', rocket: '01712-345678' },
};

export const NAV = [
  { href: '/', label: 'হোম' },
  { href: '/about', label: 'পরিচিতি' },
  { href: '/registration', label: 'রেজিস্ট্রেশন' },
  { href: '/vote', label: 'তারিখ ভোট' },
  { href: '/batches', label: 'ব্যাচ' },
  { href: '/financial', label: 'হিসাব' },
  { href: '/sponsors', label: 'স্পন্সর' },
  { href: '/gallery', label: 'গ্যালারি' },
  { href: '/updates', label: 'আপডেট' },
  { href: '/contact', label: 'যোগাযোগ' },
];

export const TIER_LABELS = {
  platinum: 'প্ল্যাটিনাম স্পন্সর',
  gold: 'গোল্ড স্পন্সর',
  silver: 'সিলভার স্পন্সর',
  community: 'কমিউনিটি পার্টনার',
};

export const PAYMENT_LABELS = { bkash: 'বিকাশ', nagad: 'নগদ', rocket: 'রকেট', cash: 'নগদ টাকা জমা' };

export const ROLE_LABELS = { member: 'সদস্য', moderator: 'মডারেটর', admin: 'প্রশাসক', owner: 'প্রধান নিয়ন্ত্রক' };

export const STATUS_LABELS = {
  pending: 'অপেক্ষমাণ',
  approved: 'অনুমোদিত',
  rejected: 'বাতিল',
  verified: 'যাচাইকৃত',
  unverified: 'অযাচাইকৃত',
};
