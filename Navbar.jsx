'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Logo from './ui/Logo';
import { NAV, ROLE_LABELS } from '@/lib/site';
import { useAuth } from '@/lib/auth';
import { useSettings } from '@/lib/settings';
import NotificationBell from './feed/NotificationBell';

// Routes that open with a dark-green hero behind the fixed navbar.
const DARK_HERO_ROUTES = ['/', '/about', '/registration', '/batches', '/financial', '/sponsors', '/gallery', '/updates', '/contact'];

export default function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { settings } = useSettings();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  // Insert the community feed ("আড্ডা") link right after "গ্যালারি" when the
  // feature is on. NAV index 7 = গ্যালারি (তারিখ ভোট was added at index 3).
  const navItems = settings.featureFeed
    ? [...NAV.slice(0, 8), { href: '/feed', label: 'আড্ডা' }, ...NAV.slice(8)]
    : NAV;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  const onDarkHero = DARK_HERO_ROUTES.some((r) => (r === '/' ? pathname === '/' : pathname === r || pathname.startsWith(`${r}/`)));
  // "overlay" = transparent bar with light text, sitting over the dark hero
  const overlay = onDarkHero && !scrolled;

  // The hidden owner uses the admin panel (its oversight tab lives there).
  const dashHref = ['admin', 'owner'].includes(user?.role) ? '/admin' : user?.role === 'moderator' ? '/moderator' : '/dashboard';

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-apple ${
        overlay ? 'bg-transparent' : 'border-b border-hairline/80 bg-canvas/80 shadow-soft backdrop-blur-xl backdrop-saturate-150'
      }`}
      style={{ minHeight: 'var(--header-h)' }}
    >
      <nav className="mx-auto flex h-[72px] w-full max-w-[1600px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-10">
        <Logo variant={overlay ? 'dark' : 'light'} />

        {/* Desktop nav */}
        <ul className="hidden items-center gap-0.5 xl:flex 2xl:gap-1">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`relative whitespace-nowrap rounded-full px-2.5 py-2 text-[14.5px] font-medium transition-colors duration-200 2xl:px-3.5 2xl:text-base ${
                    overlay
                      ? active ? 'text-white' : 'text-white/80 hover:text-white'
                      : active ? 'text-forest-700' : 'text-ink-soft hover:text-forest-600'
                  }`}
                >
                  {item.label}
                  {active && <span className="absolute inset-x-2.5 -bottom-px h-0.5 rounded-full bg-gold-300 2xl:inset-x-3.5" />}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          {user && settings.featureFeed && <NotificationBell overlay={overlay} />}
          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href={dashHref} className="btn btn-md btn-gold whitespace-nowrap">{ROLE_LABELS[user.role]} প্যানেল</Link>
              <button onClick={logout} className={`btn btn-md whitespace-nowrap ${overlay ? 'btn-dark' : 'btn-ghost'}`}>লগআউট</button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href="/login" className={`btn btn-md whitespace-nowrap ${overlay ? 'btn-dark' : 'btn-ghost'}`}>লগইন</Link>
              <Link href="/registration" className="btn btn-md btn-gold whitespace-nowrap">রেজিস্ট্রেশন</Link>
            </div>
          )}

          {/* Mobile toggle */}
          <button
            onClick={() => setOpen((v) => !v)}
            className={`grid h-10 w-10 place-items-center rounded-full border backdrop-blur xl:hidden ${
              overlay ? 'border-white/25 bg-white/10' : 'border-hairline bg-white/70'
            }`}
            aria-label="মেনু"
            aria-expanded={open}
          >
            <span className="relative block h-4 w-5">
              <span className={`absolute left-0 h-0.5 w-5 rounded transition-all duration-300 ${overlay ? 'bg-white' : 'bg-forest-700'} ${open ? 'top-1.5 rotate-45' : 'top-0'}`} />
              <span className={`absolute left-0 top-1.5 h-0.5 w-5 rounded transition-all duration-300 ${overlay ? 'bg-white' : 'bg-forest-700'} ${open ? 'opacity-0' : 'opacity-100'}`} />
              <span className={`absolute left-0 h-0.5 w-5 rounded transition-all duration-300 ${overlay ? 'bg-white' : 'bg-forest-700'} ${open ? 'top-1.5 -rotate-45' : 'top-3'}`} />
            </span>
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      <div
        className={`overflow-hidden border-t border-hairline bg-canvas/95 backdrop-blur-xl transition-[max-height] duration-500 ease-expo xl:hidden ${
          open ? 'max-h-[80vh]' : 'max-h-0'
        }`}
      >
        <ul className="container-px flex flex-col gap-1 py-4">
          {navItems.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`block rounded-xl px-4 py-3 text-[15px] font-medium ${
                  pathname === item.href ? 'bg-forest-50 text-forest-700' : 'text-ink-soft hover:bg-forest-50/60'
                }`}
              >
                {item.label}
              </Link>
            </li>
          ))}
          <li className="mt-2 flex gap-2 px-1">
            {user ? (
              <>
                <Link href={dashHref} className="btn btn-md btn-primary flex-1">{ROLE_LABELS[user.role]} প্যানেল</Link>
                <button onClick={logout} className="btn btn-md btn-ghost flex-1">লগআউট</button>
              </>
            ) : (
              <>
                <Link href="/login" className="btn btn-md btn-ghost flex-1">লগইন</Link>
                <Link href="/registration" className="btn btn-md btn-gold flex-1">রেজিস্ট্রেশন</Link>
              </>
            )}
          </li>
        </ul>
      </div>
    </header>
  );
}
