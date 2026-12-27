'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Logo from '../ui/Logo';
import { Spinner } from '../ui/Bits';
import { useAuth } from '@/lib/auth';
import { ROLE_LABELS } from '@/lib/site';

const RANK = { member: 1, moderator: 2, admin: 3, owner: 4 };

// Role-guarded dashboard layout with a responsive sidebar.
// `nav` = [{ key, label, icon }], controlled tabs via `active`/`onSelect`.
export default function DashboardShell({ minRole = 'member', title, nav = [], active, onSelect, children }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [loading, user, router]);

  if (loading) return <Center><Spinner /></Center>;
  if (!user) return null;

  if ((RANK[user.role] || 0) < RANK[minRole]) {
    return (
      <Center>
        <div className="card max-w-md p-10 text-center">
          <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-red-50 text-3xl">🛡️</div>
          <h2 className="font-display text-2xl font-bold text-ink">অ্যাক্সেস নিষিদ্ধ</h2>
          <p className="mt-2 text-ink-muted">এই প্যানেলটি শুধুমাত্র {ROLE_LABELS[minRole]} ও তদূর্ধ্বদের জন্য।</p>
          <Link href="/" className="btn btn-md btn-primary mt-6">হোমে ফিরুন</Link>
        </div>
      </Center>
    );
  }

  const Sidebar = (
    <div className="flex h-full flex-col">
      <div className="border-b border-white/10 px-6 py-5"><Logo variant="dark" /></div>
      <nav className="flex-1 space-y-1 overflow-y-auto p-4">
        {nav.map((n) =>
          n.href ? (
            // External destination (e.g. the আড্ডা feed page) — a real link, not a tab.
            <Link
              key={n.key}
              href={n.href}
              className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-medium text-white/65 transition-all hover:bg-white/10 hover:text-white"
            >
              <span className="text-lg">{n.icon}</span> {n.label}
              <span className="ml-auto text-xs opacity-60">↗</span>
            </Link>
          ) : (
            <button
              key={n.key}
              onClick={() => { onSelect(n.key); setOpen(false); }}
              className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-medium transition-all ${
                active === n.key ? 'bg-white/15 text-white shadow-soft' : 'text-white/65 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="text-lg">{n.icon}</span> {n.label}
            </button>
          )
        )}
      </nav>
      <div className="border-t border-white/10 p-4">
        <div className="mb-3 flex items-center gap-3 rounded-2xl bg-white/5 px-3 py-2.5">
          <div className="grid h-9 w-9 place-items-center rounded-full bg-gold-300 font-bold text-forest-900">{user.name?.[0] || '👤'}</div>
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-white">{user.name}</div>
            <div className="text-xs text-gold-200/80">{ROLE_LABELS[user.role]}</div>
          </div>
        </div>
        <div className="flex gap-2">
          <Link href="/" className="btn btn-md btn-dark flex-1 text-xs">সাইট</Link>
          <button onClick={logout} className="btn btn-md flex-1 bg-white/10 text-xs text-white ring-1 ring-white/20 hover:bg-white/20">লগআউট</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas lg:grid lg:grid-cols-[280px_1fr]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen bg-forest-800 lg:block">{Sidebar}</aside>

      {/* Mobile sidebar */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-forest-950/50 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-72 bg-forest-800 shadow-lift">{Sidebar}</aside>
        </div>
      )}

      <div className="flex min-h-screen flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-hairline bg-canvas/80 px-5 py-4 backdrop-blur-xl sm:px-8">
          <div className="flex items-center gap-3">
            <button onClick={() => setOpen(true)} className="grid h-10 w-10 place-items-center rounded-xl border border-hairline bg-white lg:hidden" aria-label="মেনু">☰</button>
            <h1 className="font-display text-xl font-bold text-forest-700 sm:text-2xl">{title}</h1>
          </div>
          <span className="hidden text-sm text-ink-muted sm:block">স্বাগতম, <strong className="text-ink">{user.name}</strong></span>
        </header>
        <main className="flex-1 p-5 sm:p-8">{children}</main>
      </div>
    </div>
  );
}

function Center({ children }) {
  return <div className="grid min-h-screen place-items-center bg-canvas p-5">{children}</div>;
}
