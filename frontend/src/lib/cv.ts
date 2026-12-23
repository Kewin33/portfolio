import { eventText, type CvEvent, type Locale } from './content';

/** Where an entry belongs. The first match wins. */
const SECTIONS = [
  ['work', ['Work']],
  ['education', ['Education', 'Studium']],
  ['projects', ['Project']],
  ['awards', ['Awards']],
  ['engagement', ['Soft Skills', 'Schach']],
] as const;

export type SectionKey = (typeof SECTIONS)[number][0];
export type CvEntry = { id: string; title: string; place: string; description: string; dates: string; key: boolean; section: SectionKey; start: string; end: string };

function cvDates(event: CvEvent, sinceWord: string) {
  // By hand: browsers and Node.js disagree about "05/2026" and "05.2026".
  const format = (date: string) => `${date.slice(5, 7)}/${date.slice(0, 4)}`;
  const from = format(event.start);
  if (!event.end) return `${sinceWord} ${from}`;
  const to = format(event.end);
  return from === to ? from : `${from} – ${to}`;
}

/** All entries, newest first. "key" marks those that belong into the short version. */
export function cvEntries(events: CvEvent[], locale: Locale, sinceWord: string): CvEntry[] {
  return [...events]
    .sort((a, b) => b.start.localeCompare(a.start))
    .flatMap((e) => {
      const section = SECTIONS.find(([, tags]) => tags.some((tag) => e.tags.includes(tag)))?.[0];
      return section ? [{ id: e.id, ...eventText(e, locale), dates: cvDates(e, sinceWord), key: e.tags.includes('CV'), section, start: e.start, end: e.end }] : [];
    });
}

export const cvSections = (events: CvEvent[], locale: Locale, sinceWord: string) => {
  const entries = cvEntries(events, locale, sinceWord);
  return SECTIONS.map(([key]) => ({ key, entries: entries.filter((e) => e.section === key) })).filter((s) => s.entries.length > 0);
};

/** Addresses of the generated PDF, see app/cv/[file]. */
export const CV_FILES: Record<Locale, string> = { de: 'Alexander-Chen-Lebenslauf.pdf', en: 'Alexander-Chen-CV.pdf' };
