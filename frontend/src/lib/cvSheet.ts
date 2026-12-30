import { getTranslations } from 'next-intl/server';
import { CV_LINKS } from '@/content/cvLinks';
import { getCv, getProjects, type Locale } from './content';
import { cvSections, type CvEntry, type SectionKey } from './cv';
import { SITE_URL } from './metadata';

export type CvLink = { label: string; href: string };
export type CvSheet = {
  name: string;
  title: string;
  contact: CvLink[];
  /** short: name and result fit on one line */
  sections: { title: string; short: boolean; entries: (Pick<CvEntry, 'id' | 'title' | 'place' | 'description' | 'dates'> & { href?: string })[] }[];
  skillsTitle: string;
  skills: { label: string; text: string }[];
};

export const SKILLS = ['programming', 'ai', 'web', 'tools', 'languages', 'interests'] as const;
const ORDER: SectionKey[] = ['education', 'work', 'projects', 'awards', 'engagement'];

/** Years are enough on paper. Jobs keep their months, a few of them would look longer otherwise. */
function sheetDates({ start, end, section, dates }: CvEntry, sinceWord: string) {
  if (section === 'work') return dates;
  const [from, to] = [start.slice(0, 4), end?.slice(0, 4)];
  if (!to) return `${sinceWord} ${from}`;
  return from === to ? from : `${from} – ${to}`;
}

/**
 * The CV on paper: one content for the PDF and for printing the CV page.
 * Without phone number and address on purpose: both are public.
 */
export async function cvSheet(locale: Locale): Promise<CvSheet> {
  const t = await getTranslations({ locale, namespace: 'CV' });
  const [{ events }, projects] = await Promise.all([getCv(), getProjects()]);
  const home = `${SITE_URL}/${locale}`;
  const live = new Set(projects.map((p) => p.slug));
  const all = cvSections(events, locale, t('since'));
  return {
    name: 'Alexander (Qingzhi) Chen',
    title: t('title'),
    contact: [
      { label: 'qingzhi1002@gmail.com', href: 'mailto:qingzhi1002@gmail.com' },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/alexander-chen-021562372/' },
      { label: 'github.com/kewin33', href: 'https://github.com/kewin33' },
      { label: SITE_URL.replace('https://', ''), href: home },
    ],
    sections: ORDER.flatMap((key) => {
      const entries = all.find((s) => s.key === key)?.entries.filter((e) => e.key) ?? [];
      return entries.length === 0 ? [] : [{
        title: t(`sections.${key}`),
        short: key === 'awards',
        entries: entries.map((e) => ({
          id: e.id, title: e.title, place: e.place, description: e.description, dates: sheetDates(e, t('since')),
          href: live.has(CV_LINKS[e.id]) ? `${home}/projects/${CV_LINKS[e.id]}` : undefined,
        })),
      }];
    }),
    skillsTitle: t('skillsTitle'),
    skills: SKILLS.map((key) => ({ label: t(`skills.${key}.label`), text: t(`skills.${key}.text`) })),
  };
}
