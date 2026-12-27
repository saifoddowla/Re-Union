'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import SiteShell from '@/components/SiteShell';
import Logo from '@/components/ui/Logo';
import { Alert, Spinner } from '@/components/ui/Bits';
import { useAuth } from '@/lib/auth';
import { apiError } from '@/lib/api';
import { useSettings } from '@/lib/settings';

export default function LoginPage() {
  const router = useRouter();
  const { settings: SITE } = useSettings();
  const { login, logout } = useAuth();
  const [form, setForm] = useState({ mobile: '', password: '' });
  const [role, setRole] = useState(''); // selected role — required before login
  const [show, setShow] = useState(false);

  const ROLE_LABELS = { admin: 'প্রশাসক', moderator: 'মডারেটর', member: 'সদস্য' };
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const redirectByRole = (role) =>
    router.push(role === 'admin' ? '/admin' : role === 'moderator' ? '/moderator' : '/dashboard');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    // Read straight from the DOM so browser password-manager autofill (which may
    // not fire React's onChange) is always captured. Trim stray spaces and
    // normalise Bengali digits so a leading space or ০-৯ never fails validation.
    const el = e.currentTarget;
    const rawMobile = (el.elements.mobile?.value ?? form.mobile) || '';
    const rawPass = (el.elements.password?.value ?? form.password) || '';
    const password = rawPass.trim();

    // The identifier is normally a BD mobile number, but an email is also accepted
    // (used by the site owner's private login). Detect '@' and validate accordingly.
    let identifier;
    if (rawMobile.includes('@')) {
      identifier = rawMobile.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier)) {
        setError('সঠিক মোবাইল নম্বর বা ইমেইল দিন');
        return;
      }
    } else {
      identifier = rawMobile
        .replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d))
        .replace(/\D/g, '');
      if (!/^01[3-9]\d{8}$/.test(identifier)) {
        setError('সঠিক ১১-ডিজিটের মোবাইল নম্বর দিন (যেমন: 01XXXXXXXXX)');
        return;
      }
    }
    if (!password) {
      setError('পাসওয়ার্ড দিন');
      return;
    }
    if (!role) {
      setError('আগে আপনার ভূমিকা নির্বাচন করুন — সদস্য / মডারেটর / প্রশাসক।');
      return;
    }

    setLoading(true);
    try {
      const user = await login(identifier, password);
      // Enforce the selected role — a member must pick "সদস্য", a moderator
      // "মডারেটর", an admin "প্রশাসক". Wrong button → login is blocked.
      // The hidden owner is treated exactly like an admin here (selects "প্রশাসক"),
      // so its real role is never revealed on this public screen.
      const effectiveRole = user.role === 'owner' ? 'admin' : user.role;
      if (effectiveRole !== role) {
        await logout();
        setError(`আপনি "${ROLE_LABELS[role]}" নির্বাচন করেছেন, কিন্তু এই অ্যাকাউন্টটি "${ROLE_LABELS[effectiveRole] || effectiveRole}"। সঠিক বাটনটি নির্বাচন করে আবার লগইন করুন।`);
        return;
      }
      redirectByRole(effectiveRole);
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SiteShell>
      <section className="relative flex min-h-[calc(100vh-72px)] items-center justify-center overflow-hidden px-5 pt-[var(--header-h)]">
        <div className="absolute inset-0 texture-grid opacity-50" aria-hidden />
        <div className="absolute left-1/2 top-24 h-72 w-72 -translate-x-1/2 rounded-full bg-forest-200/30 blur-3xl" aria-hidden />

        <div className="relative w-full max-w-md py-12">
          <div className="mb-8 flex flex-col items-center text-center">
            <Logo compact />
            <h1 className="mt-5 font-display text-3xl font-bold text-forest-700">পুনর্মিলনী-২০২৬</h1>
            <p className="mt-1 text-sm text-ink-muted">{SITE.schoolName}</p>
          </div>

          <form onSubmit={submit} className="card space-y-5 p-7">
            <div>
              <h2 className="font-display text-xl font-bold text-forest-700">লগইন করুন</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                আগে নিচ থেকে আপনার <strong>ভূমিকা</strong> নির্বাচন করুন, তারপর মোবাইল নম্বর ও পাসওয়ার্ড দিয়ে লগইন করুন।
              </p>
            </div>
            <div>
              <p className="mb-2 text-sm font-medium text-ink-soft">আপনার ভূমিকা নির্বাচন করুন <span className="text-red-500">*</span></p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { key: 'member', icon: '👤', label: 'সদস্য' },
                  { key: 'moderator', icon: '🛡️', label: 'মডারেটর' },
                  { key: 'admin', icon: '👑', label: 'প্রশাসক' },
                ].map((r) => (
                  <button
                    type="button"
                    key={r.key}
                    onClick={() => setRole(r.key)}
                    aria-pressed={role === r.key}
                    className={`flex flex-col items-center gap-1 rounded-2xl border-2 px-2 py-3 text-xs font-semibold transition ${
                      role === r.key
                        ? 'border-forest-500 bg-forest-50 text-forest-700 shadow-soft'
                        : 'border-hairline text-ink-soft hover:border-forest-300'
                    }`}
                  >
                    <span className="text-2xl" aria-hidden>{r.icon}</span>
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
            {error && <Alert tone="red">{error}</Alert>}
            <div>
              <label className="field-label">মোবাইল নম্বর</label>
              <input
                className="field"
                name="mobile"
                autoComplete="username"
                placeholder="01XXXXXXXXX"
                inputMode="numeric"
                value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="field-label">পাসওয়ার্ড</label>
              <div className="relative">
                <input
                  className="field pr-12"
                  name="password"
                  autoComplete="current-password"
                  type={show ? 'text' : 'password'}
                  placeholder="পাসওয়ার্ড দিন"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
                <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-faint hover:text-forest-600" aria-label="পাসওয়ার্ড দেখুন">
                  {show ? '🙈' : '👁️'}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn btn-lg btn-primary w-full">
              {loading ? <Spinner className="border-white/40 border-t-white" /> : '→ লগইন করুন'}
            </button>
            <p className="text-center text-sm text-ink-muted">
              রেজিস্ট্রেশন করেননি?{' '}
              <Link href="/registration" className="font-semibold text-forest-600 hover:text-forest-700">এখনই করুন</Link>
            </p>
          </form>
        </div>
      </section>
    </SiteShell>
  );
}
