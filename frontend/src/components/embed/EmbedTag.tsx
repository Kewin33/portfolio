"use client";

import { ExternalLink } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Hint } from '@/components/ui/Hint';

/** Says that this part is an app of its own, and opens it alone. */
export default function EmbedTag({ href, className = '' }: { href: string; className?: string }) {
  const t = useTranslations('Module');
  return (
    <Hint label={t('tagHint')}>
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        aria-label={`${t('tag')}. ${t('tagHint')}`}
        className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-full sm:min-h-8 sm:border border-slate-300 bg-white/90 text-xs font-semibold text-slate-700 sm:px-3 transition-colors hover:border-blue-500 hover:text-blue-700 dark:border-slate-600 dark:bg-slate-900/90 dark:text-slate-200 dark:hover:border-teal-300 dark:hover:text-teal-200 ${className}`}
      >
        <span className="hidden sm:inline">{t('tag')}</span> <ExternalLink className="h-[18px] w-[18px] sm:h-3.5 sm:w-3.5" />
      </a>
    </Hint>
  );
}
