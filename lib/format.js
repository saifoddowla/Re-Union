// Bengali numeral + currency + date helpers used across the UI.

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

// Convert any number/string of latin digits to Bengali digits.
export function toBn(value) {
  if (value === null || value === undefined) return '';
  return String(value).replace(/\d/g, (d) => BN_DIGITS[d]);
}

// Group with thousands separators then convert to Bengali, e.g. 875000 -> ৮,৭৫,০০০ (lakh grouping)
export function bnNumber(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '০';
  const n = Math.round(Number(value));
  // Indian/Bengali grouping (lakh, crore)
  const s = String(Math.abs(n));
  let out;
  if (s.length <= 3) out = s;
  else {
    const last3 = s.slice(-3);
    const rest = s.slice(0, -3);
    out = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last3;
  }
  return (n < 0 ? '-' : '') + toBn(out);
}

// Currency in Taka, e.g. ৳৮,৭৫,০০০
export function bnTaka(value) {
  return `৳${bnNumber(value)}`;
}

// Compact currency for cards, e.g. ৮.৭৫ লক্ষ
export function bnTakaCompact(value) {
  const n = Number(value) || 0;
  if (n >= 10000000) return `৳${toBn((n / 10000000).toFixed(2))} কোটি`;
  if (n >= 100000) return `৳${toBn((n / 100000).toFixed(2))} লক্ষ`;
  if (n >= 1000) return `৳${toBn((n / 1000).toFixed(1))} হাজার`;
  return bnTaka(n);
}

const BN_MONTHS = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];

// Format a date as e.g. ১৯ জুলাই ২০২৬
export function bnDate(input) {
  const d = new Date(input);
  if (Number.isNaN(d.getTime())) return '';
  return `${toBn(d.getDate())} ${BN_MONTHS[d.getMonth()]} ${toBn(d.getFullYear())}`;
}

export function bnPercent(value) {
  return `${toBn(Math.round(value))}%`;
}
