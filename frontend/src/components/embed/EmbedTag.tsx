"use client";

import { ExternalLink } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Hint } from '@/components/ui/Hint';

/** Says that this part is an app of its own, and opens it alone. */
export default function EmbedTag({ href }: { href: string }) {
  const t = useTranslations('Module');
  return (
    <Hint label={t('tagHint')}>
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        aria-label={`${t('tag')}. ${t('tagHint')}`}
        className="absolute right-3 top-3 z-20 inline-flex min-h-8 items-center gap-1.5 rounded-full border border-slate-300 bg-white/90 px-3 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur transition-colors hover:border-blue-500 hover:text-blue-700 dark:border-slate-600 dark:bg-slate-900/90 dark:text-slate-200 dark:hover:border-teal-300 dark:hover:text-teal-200"
      >
        {t('tag')} <ExternalLink size={13} />
      </a>
    </Hint>
  );
}
