import './globals.css';
import { Hind_Siliguri, Tiro_Bangla } from 'next/font/google';
import { AuthProvider } from '@/lib/auth';
import { SettingsProvider } from '@/lib/settings';
import { SITE } from '@/lib/site';

const hind = Hind_Siliguri({
  subsets: ['bengali', 'latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-hind',
  display: 'swap',
});

const tiro = Tiro_Bangla({
  subsets: ['bengali', 'latin'],
  weight: ['400'],
  style: ['normal', 'italic'],
  variable: '--font-tiro',
  display: 'swap',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${SITE.siteName} — ${SITE.schoolName}`,
    template: `%s — ${SITE.siteName}`,
  },
  description:
    'বয়ড়া ইসরাইল আহম্মদ উচ্চ বিদ্যালয় পুনর্মিলনী ২০২৬ — অনলাইন রেজিস্ট্রেশন, আর্থিক স্বচ্ছতা, ব্যাচ ডিরেক্টরি ও লাইভ পরিসংখ্যান।',
  keywords: ['পুনর্মিলনী', 'বয়ড়া ইসরাইল আহম্মদ উচ্চ বিদ্যালয়', 'reunion', 'alumni', 'BIAHS'],
  openGraph: {
    title: `${SITE.siteName} — ${SITE.schoolName}`,
    description: SITE.slogan,
    type: 'website',
    locale: 'bn_BD',
    siteName: SITE.siteName,
  },
  twitter: { card: 'summary_large_image', title: SITE.siteName, description: SITE.slogan },
  robots: { index: true, follow: true },
};

export const viewport = {
  themeColor: '#1B5E20',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="bn" className={`${hind.variable} ${tiro.variable}`}>
      <body>
        <AuthProvider>
          <SettingsProvider>{children}</SettingsProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
