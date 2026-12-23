"use client";

import { useState } from 'react';
import { ToggleGroup } from 'radix-ui';
import { ChartGantt, Download, GitBranch, List } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import type { Cv, Locale } from '@/lib/content';
import { CV_FILES, cvEntries, cvSections } from '@/lib/cv';
import BarTimeline from './BarTimeline';
import GitTimeline, { AREA } from './GitTimeline';

const VIEW = 'inline-flex min-h-11 items-center gap-2 rounded-lg px-3 font-medium sm:px-4 transition-colors data-[state=on]:bg-white data-[state=on]:text-blue-700 data-[state=on]:shadow dark:data-[state=on]:bg-slate-950 dark:data-[state=on]:text-teal-200';

export default function CvViews({ cv }: { cv: Cv }) {
  const t = useTranslations('CV');
  const locale = useLocale() as Locale;
  const [view, setView] = useState('timeline');
  const [all, setAll] = useState(false);
  const [area, setArea] = useState('');
  const sections = cvSections(cv.events, locale, t('since'));
  const hidden = sections.reduce((n, s) => n + s.entries.filter((e) => !e.key).length, 0);
  const entries = cvEntries(cv.events, locale, t('since')).filter((e) => all || e.key);
  const more = hidden > 0 && (
    <button type="button" onClick={() => setAll(!all)} className="min-h-12 rounded-xl border border-slate-300 px-5 font-medium transition-colors hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-800">
      {all ? t('less') : t('more', { count: hidden })}
    </button>
  );

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <ToggleGroup.Root type="single" value={view} onValueChange={(v) => v && setView(v)} aria-label={t('view')} className="inline-flex rounded-xl bg-slate-200/70 p-1 dark:bg-slate-800">
          <ToggleGroup.Item value="timeline" className={VIEW}><GitBranch size={18} />{t('timeline')}</ToggleGroup.Item>
          <ToggleGroup.Item value="bars" className={VIEW}><ChartGantt size={18} />{t('bars')}</ToggleGroup.Item>
          <ToggleGroup.Item value="list" className={VIEW}><List size={18} />{t('list')}</ToggleGroup.Item>
        </ToggleGroup.Root>
        <a href={`/cv/${CV_FILES[locale]}`} download className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-blue-600 px-5 font-medium text-white transition-colors hover:bg-blue-700">
          <Download size={18} />{t('download')}
        </a>
      </div>

      {view === 'bars' && <BarTimeline cv={cv} />}
      {view === 'list' && (
        <div className="space-y-14">
          {sections.map((section) => {
            const entries = section.entries.filter((e) => all || e.key);
            return entries.length > 0 && (
              <section key={section.key} className="grid gap-x-12 gap-y-4 lg:grid-cols-[14rem_1fr]">
                <h2 className="text-2xl font-bold text-blue-700 dark:text-teal-200 lg:sticky lg:top-20 lg:self-start">{t(`sections.${section.key}`)}</h2>
                <ul className="divide-y divide-slate-200 dark:divide-slate-700">
                  {entries.map((e) => (
                    <li key={e.id} className="grid gap-x-8 gap-y-1 py-4 first:pt-0 sm:grid-cols-[11rem_1fr]">
                      <span className="tabular-nums text-slate-600 dark:text-slate-300">{e.dates}</span>
                      <div>
                        <h3 className="text-lg font-semibold">{e.title}</h3>
                        {e.place && <p className="text-slate-700 dark:text-slate-200">{e.place}</p>}
                        {e.description && <p className="mt-1 leading-relaxed text-slate-600 dark:text-slate-300">{e.description}</p>}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
          {more}
        </div>
      )}
      {view === 'timeline' && (
        <div>
          {/* The legend is the filter: a colour means the same as the button. */}
          <ToggleGroup.Root type="single" value={area} onValueChange={setArea} aria-label={t('filter')} className="mb-10 flex flex-wrap gap-2">
            {sections.map(({ key }) => (
              <ToggleGroup.Item key={key} value={key} className={`inline-flex min-h-11 items-center gap-2 rounded-full border border-slate-300 px-4 text-sm font-semibold transition-colors hover:bg-slate-100 data-[state=on]:border-current data-[state=on]:bg-white dark:border-slate-600 dark:hover:bg-slate-800 dark:data-[state=on]:border-current dark:data-[state=on]:bg-slate-900 ${AREA[key]}`}>
                <span aria-hidden className="h-3 w-3 rounded-full bg-current" />{t(`sections.${key}`)}
              </ToggleGroup.Item>
            ))}
          </ToggleGroup.Root>
          <GitTimeline entries={entries} area={area} today={t('today')} />
          {more}
        </div>
      )}
    </>
  );
}
