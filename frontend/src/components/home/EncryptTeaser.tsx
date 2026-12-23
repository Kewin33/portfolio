"use client";

import { ArrowRight, Lock } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { togglePage } from '@/lib/encrypt';

export default function EncryptTeaser() {
  const t = useTranslations('Encrypt');
  return (
    <section className="bg-slate-900 px-6 py-16 text-white dark:bg-black/40 md:px-10 md:py-20">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-3xl font-bold leading-tight md:text-4xl">{t('title')}</h2>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-200">{t('text')}</p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-x-6 gap-y-3">
          <button type="button" onClick={togglePage} className="inline-flex min-h-14 items-center gap-3 rounded-xl bg-teal-300 px-7 text-lg font-semibold text-slate-950 transition-all duration-300 hover:-translate-y-0.5 hover:bg-teal-200">
            <Lock size={20} /> {t('button')}
          </button>
          <Link href="/projects/llm-mit-fhe" className="inline-flex min-h-12 items-center gap-2 font-medium text-teal-200 underline-offset-4 hover:underline">{t('more')} <ArrowRight size={18} /></Link>
        </div>
      </div>
    </section>
  );
}
