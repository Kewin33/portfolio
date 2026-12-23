"use client";

import { useEffect } from 'react';
import { LockOpen } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { usePathname } from '@/i18n/routing';
import { forgetPage, togglePage, useEncrypted } from '@/lib/encrypt';

/** The way back while the page is unreadable. */
export default function EncryptBar() {
  const t = useTranslations('Encrypt');
  const on = useEncrypted();
  const path = usePathname();
  useEffect(() => forgetPage, [path]);
  if (!on) return null;
  return (
    <div role="status" className="ui-modal fixed inset-x-3 bottom-20 z-50 mx-auto flex max-w-2xl flex-col items-start gap-4 rounded-2xl bg-slate-950 p-5 text-white shadow-2xl ring-1 ring-teal-300/40 sm:flex-row sm:items-center">
      <p className="flex-1 leading-relaxed">{t('bar')} <span className="block text-sm text-slate-300">{t('honest')}</span></p>
      <button type="button" autoFocus onClick={togglePage} className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-xl bg-teal-300 px-5 font-semibold text-slate-950 transition-colors hover:bg-teal-200">
        <LockOpen size={18} /> {t('unlock')}
      </button>
    </div>
  );
}
