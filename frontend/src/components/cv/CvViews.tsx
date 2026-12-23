"use client";

import { useState } from 'react';
import { ToggleGroup } from 'radix-ui';
import { ChartGantt, Download, List } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import Timeline from '@/components/timeline/Timeline';
import { textOn } from '@/components/timeline/timelineLayout';
import { eventText, type Cv, type Locale } from '@/lib/content';
import { CV_FILES, cvSections } from '@/lib/cv';

const TAGS = ['Work', 'Studium', 'Education', 'Project', 'Awards', 'Schach', 'Soft Skills'] as const;
const VIEW = 'inline-flex min-h-11 items-center gap-2 rounded-lg px-4 font-medium transition-colors data-[state=on]:bg-white data-[state=on]:text-blue-700 data-[state=on]:shadow dark:data-[state=on]:bg-slate-950 dark:data-[state=on]:text-teal-200';

export default function CvViews({ cv }: { cv: Cv }) {
  const t = useTranslations('CV');
  const locale = useLocale() as Locale;
  const [view, setView] = useState('list');
  const [all, setAll] = useState(false);
  // One area at a time leaves room for the bars, all together only fit as a list.
  const [tag, setTag] = useState<string>('Education');
  const sections = cvSections(cv.events, locale, t('since'));
  const hidden = sections.reduce((n, s) => n + s.entries.filter((e) => !e.key).length, 0);
  const used = TAGS.filter((name) => cv.events.some((e) => e.tags.includes(name)));

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <ToggleGroup.Root type="single" value={view} onValueChange={(v) => v && setView(v)} aria-label={t('view')} className="inline-flex rounded-xl bg-slate-200/70 p-1 dark:bg-slate-800">
          <ToggleGroup.Item value="list" className={VIEW}><List size={18} />{t('list')}</ToggleGroup.Item>
          <ToggleGroup.Item value="timeline" className={VIEW}><ChartGantt size={18} />{t('timeline')}</ToggleGroup.Item>
        </ToggleGroup.Root>
        <a href={`/cv/${CV_FILES[locale]}`} download className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-blue-600 px-5 font-medium text-white transition-colors hover:bg-blue-700">
          <Download size={18} />{t('download')}
        </a>
      </div>

      {view === 'list' ? (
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
          {hidden > 0 && (
            <button type="button" onClick={() => setAll(!all)} className="min-h-12 rounded-xl border border-slate-300 px-5 font-medium transition-colors hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-800">
              {all ? t('less') : t('more', { count: hidden })}
            </button>
          )}
        </div>
      ) : (
        <div>
          {/* The legend is the filter: a colour means the same as the button. */}
          <ToggleGroup.Root type="single" value={tag} onValueChange={setTag} aria-label={t('filter')} className="mb-8 flex flex-wrap gap-2">
            {used.map((name) => {
              const color = cv.tagColors[name] ?? '#94a3b8';
              return (
                <ToggleGroup.Item key={name} value={name} style={{ background: color, color: textOn(color) }} className={`min-h-11 rounded-full px-4 text-sm font-semibold transition-all ${tag && tag !== name ? 'opacity-40 hover:opacity-80' : ''} data-[state=on]:ring-2 data-[state=on]:ring-slate-900 data-[state=on]:ring-offset-2 dark:data-[state=on]:ring-white dark:data-[state=on]:ring-offset-slate-900`}>
                  {t(`tags.${name}`)}
                </ToggleGroup.Item>
              );
            })}
          </ToggleGroup.Root>
          <div className="overflow-x-auto">
            <Timeline
              fitWidth
              events={cv.events.filter((e) => !tag || e.tags.includes(tag)).map((e) => ({ ...e, ...eventText(e, locale) }))}
              tagColors={cv.tagColors}
            />
          </div>
        </div>
      )}
    </>
  );
}
