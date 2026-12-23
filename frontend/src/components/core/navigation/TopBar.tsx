'use client';

import { Search } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { usePathname } from '@/i18n/routing';
import Breadcrumb from '@/components/core/layout/Breadcrumb';
import AccountControls from '@/components/core/auth/AccountControls';
import EmbedTag from '@/components/embed/EmbedTag';
import { send } from '@/lib/signals';
import { MODULES } from '@/modules';
import { moduleForPath } from '@/modules/types';
import Sidebar from './Sidebar';

export default function TopBar() {
  const t = useTranslations('Palette');
  const locale = useLocale();
  const path = usePathname();
  const own = moduleForPath(MODULES, path);
  return (
    <header className="sticky top-0 z-40 h-14 border-b border-slate-200/70 bg-white/80 px-2 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/80 md:px-4">
      <div className="flex h-full items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1">
          <Sidebar />
          <Breadcrumb />
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {own && <EmbedTag href={`/modules/${own.app}/${locale}${path}`} className="sm:mr-2" />}
          <button
            type="button"
            onClick={() => send('palette')}
            aria-label={t('open')}
            className="inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-full text-sm text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 md:h-10 md:border md:border-slate-300 md:px-4 md:dark:border-slate-700"
          >
            <Search size={18} />
            <span className="hidden md:inline">{t('short')}</span>
            <kbd className="hidden rounded border border-slate-300 px-1.5 text-xs font-sans dark:border-slate-600 lg:inline">{t('key')}</kbd>
          </button>
          <div className="hidden sm:block"><AccountControls /></div>
        </div>
      </div>
    </header>
  );
}
