"use client";

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { Check, Sparkles } from 'lucide-react';
import SectionHeader from '@/components/content/SectionHeader';
import { useUser } from '@/hooks/auth/useUser';
import { useRouter } from '@/i18n/routing';
import { api } from '@/lib/api';
import { GOOGLE_LOGIN, signInWithGoogle, signInWithToken } from '@/lib/session';

export default function LoginPage() {
  const t = useTranslations('Login');
  const router = useRouter();
  const { user } = useUser();
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const waiting = user?.role === 'pending';

  useEffect(() => {
    if (user && !waiting) router.replace('/');
  }, [router, user, waiting]);

  async function attempt(login: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await login();
    } catch (err) {
      const code = (err as { code?: string }).code;
      // Closing Google's window is a decision, not an error.
      if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        setError(code === 'auth/popup-blocked' ? t('popupBlocked') : t('failed', { error: err instanceof Error ? err.message : String(err) }));
      }
    } finally {
      setBusy(false);
    }
  }

  const button =
    'inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-xl px-5 font-semibold transition-colors disabled:opacity-60';

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-8">
      <SectionHeader title={t('title')} subtitle={t('subtitle')} compact />
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="mt-8 grid overflow-hidden rounded-3xl bg-white shadow-sm dark:bg-slate-900 md:grid-cols-2"
      >
        <aside className="bg-gradient-to-br from-blue-100 via-white to-slate-100 p-8 dark:from-slate-900 dark:via-slate-900 dark:to-teal-950">
          <h2 className="flex items-center gap-2 text-2xl font-semibold text-slate-900 dark:text-white">
            <Sparkles className="h-5 w-5 text-blue-600 dark:text-teal-200" />
            {t('sideTitle')}
          </h2>
          <ul className="mt-6 space-y-4 text-slate-700 dark:text-slate-200">
            {(['sidePointOne', 'sidePointTwo', 'sidePointThree'] as const).map((point) => (
              <li key={point} className="flex gap-3">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-blue-600 dark:text-teal-200" />
                {t(point)}
              </li>
            ))}
          </ul>
        </aside>

        <section className="flex flex-col justify-center gap-5 p-8">
          {waiting ? (
            <p role="status" className="text-lg leading-relaxed">{t('waiting', { name: user?.name || user?.email || '' })}</p>
          ) : GOOGLE_LOGIN ? (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={() => void attempt(signInWithGoogle)}
                className={`${button} border border-slate-300 bg-white text-slate-900 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700`}
              >
                <svg aria-hidden width="20" height="20" viewBox="0 0 48 48">
                  <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.1 5.3-4.6 7v5.8h7.4c4.3-4 6.9-9.9 6.9-17.3z" />
                  <path fill="#34A853" d="M24 47c6.2 0 11.4-2.1 15.2-5.6l-7.4-5.8c-2.1 1.4-4.7 2.2-7.8 2.2-6 0-11.1-4-12.9-9.5H3.5v6C7.3 41.800 15 47 24 47z" />
                  <path fill="#FBBC05" d="M11.100 28.300a14 14 0 0 1 0-8.600v-6H3.500a23 23 0 0 0 0 20.600z" />
                  <path fill="#EA4335" d="M24 10.200c3.400 0 6.400 1.200 8.800 3.400l6.600-6.600C35.400 3.300 30.200 1 24 1 15 1 7.300 6.200 3.500 13.700l7.600 6C12.900 14.200 18 10.200 24 10.200z" />
                </svg>
                {t(busy ? 'busy' : 'google')}
              </button>
              <p className="text-sm text-slate-600 dark:text-slate-300">{t('privacy')}</p>
            </>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void attempt(async () => {
                  const { access_token } = await api<{ access_token: string }>('/api/auth/admin', { method: 'POST', body: { password } });
                  await signInWithToken(access_token);
                });
              }}
              className="space-y-4"
            >
              <label className="flex flex-col gap-1.5 font-medium">
                {t('passwordLabel')}
                <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="min-h-12 rounded-xl border border-slate-300 bg-white px-4 dark:border-slate-700 dark:bg-slate-900" />
              </label>
              <button type="submit" disabled={busy} className={`${button} bg-blue-600 text-white hover:bg-blue-700`}>{t('submit')}</button>
            </form>
          )}
          {error && <p role="alert" className="rounded-xl bg-red-100 px-4 py-3 text-red-800 dark:bg-red-950 dark:text-red-200">{error}</p>}
        </section>
      </motion.div>
    </div>
  );
}
