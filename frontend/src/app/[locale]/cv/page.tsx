"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { motion } from "framer-motion";

import Timeline, { TimelineEvent } from "../../../components/timeline/Timeline";
import useTimelineData from '@/hooks/timeline/useTimelineData';
import SectionHeader from '@/components/content/SectionHeader';

const TAB_KEYS = ["education", "projects", /*"hardskills",*/ "awards", "softskills"] as const;
type TabKey = typeof TAB_KEYS[number];

const tabToTagMap: Record<TabKey, string> = {
  education: 'Education',
  projects: 'Project',
  //hardskills: 'Hard Skill',
  awards: 'Awards',
  softskills: 'Soft Skills'
};

export default function CVPage() {
  const t = useTranslations('CV');
  const tt = useTranslations('Timeline');
  const [active, setActive] = useState<TabKey>('education');

  const defaultEvents = useMemo<TimelineEvent[]>(() => [], []);

  const activeTag = tabToTagMap[active];
  const { events, tagColors, isLoading } = useTimelineData(defaultEvents, [activeTag], [activeTag]);
  const filtered = (events || []).filter(ev => (ev.tags || []).includes(activeTag) && !ev.deletedAt);
  const timelineEvents = filtered.length > 0 ? filtered : (events || []).filter(ev => !ev.deletedAt);

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="w-full px-4 md:px-8 lg:px-12 py-8">
      <SectionHeader title={t('title') || 'CV'} compact />

      <div className="mb-6 flex gap-2 flex-wrap">
        {TAB_KEYS.map((k) => (
          <button
            key={k}
            onClick={() => setActive(k)}
            aria-pressed={active === k}
            className={`px-4 py-2 rounded transition-colors ${active === k ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'}`}
          >
            {t(k) || k}
          </button>
        ))}
      </div>

      {/* CV: no filter or zoom controls here; tabs drive the filtered view */}

      <div className="w-full pb-2">
        {isLoading ? (
          <div className="text-slate-600 dark:text-slate-400">{tt('loading') ?? 'Loading timeline...'}</div>
        ) : (
          <Timeline
              events={timelineEvents}
              tagColors={tagColors}
              zoom={0.001 / 100} // match Timeline page's percent->fraction convention
              fitWidth
            />
        )}
      </div>
    </motion.div>
  );
}
