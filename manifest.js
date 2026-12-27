// PWA manifest (App Router metadata route).
export default function manifest() {
  return {
    name: 'পুনর্মিলনী ২০২৬ — বয়ড়া ইসরাইল আহম্মদ উচ্চ বিদ্যালয়',
    short_name: 'পুনর্মিলনী ২০২৬',
    description: 'বয়ড়া ইসরাইল আহম্মদ উচ্চ বিদ্যালয় পুনর্মিলনী ২০২৬ পোর্টাল',
    start_url: '/',
    display: 'standalone',
    background_color: '#F7F5EF',
    theme_color: '#1B5E20',
    lang: 'bn',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
