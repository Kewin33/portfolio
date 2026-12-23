"use client";

import { useState } from 'react';
import { ToggleGroup } from 'radix-ui';
import { useLocale, useTranslations } from 'next-intl';
import Timeline from '@/components/timeline/Timeline';
import { textOn } from '@/components/timeline/timelineLayout';
import { eventText, type Cv, type Locale } from '@/lib/content';

const TAGS = ['Work', 'Studium', 'Education', 'Project', 'Awards', 'Schach', 'Soft Skills'] as const;

/** Duration as wide bars, in the colours chosen in the admin area. */
export default function BarTimeline({ cv }: { cv: Cv }) {
  const t = useTranslations('CV');
  const locale = useLocale() as Locale;
  // One area at a time leaves room for the bars.
  const [tag, setTag] = useState<string>('Education');
  const used = TAGS.filter((name) => cv.events.some((e) => e.tags.includes(name)));

  return (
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
  );
}
