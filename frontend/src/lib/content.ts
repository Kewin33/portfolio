import snapshot from '@/content/site.json';

export type Locale = 'de' | 'en';

export type Project = {
  id: string; slug: string; index: number;
  title: string; title_de: string;
  summary: string; summary_de: string;
  description: string; description_de: string;
  story: string; story_de: string;
  highlight: string; highlight_de: string;
  period: string;
  image: string | null; github: string | null; demo: string | null;
  skills: string[];
  /** module: own app in frontend/modules, embed: foreign page in a frame, link: story only */
  kind: 'module' | 'embed' | 'link';
  status: 'live' | 'draft';
  section: 'main' | 'other';
};

export type CvEvent = {
  id: string;
  title: string; titleDe: string;
  place: string; placeDe: string;
  description: string; descriptionDe: string;
  start: string; end: string;
  tags: string[];
};

export type Cv = { events: CvEvent[]; tagColors: Record<string, string | null> };

const API = process.env.NEXT_PUBLIC_BACKEND_URL ?? '';
const REFRESH_SECONDS = 300;

/**
 * Asks the backend, which may be asleep. While building or developing, the file in the
 * repository steps in. Later an error is right: Next.js then keeps the last good page.
 */
async function load<T>(path: string, read: (data: unknown) => T | null, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${API}${path}`, { next: { revalidate: REFRESH_SECONDS }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    // null: an older backend that does not know the new fields yet.
    return read(await res.json()) ?? fallback;
  } catch (error) {
    if (process.env.NODE_ENV === 'production' && process.env.NEXT_PHASE !== 'phase-production-build') throw error;
    return fallback;
  }
}

export const getProjects = () =>
  load<Project[]>('/api/projects', (data) => {
    const { projects } = data as { projects?: Project[] };
    return projects?.length && projects.every((p) => p.slug) ? projects : null;
  }, snapshot.projects as Project[]);

export const getCv = () =>
  load<Cv>('/api/storage/timeline/events', (data) => {
    const cv = data as Cv;
    return cv.events?.some((e) => e.titleDe) ? cv : null;
  }, snapshot as unknown as Cv);

/** The texts of a project in one language. Missing German texts fall back to English. */
export function projectText(p: Project, locale: Locale) {
  const de = locale === 'de';
  return {
    title: (de && p.title_de) || p.title,
    summary: (de && p.summary_de) || p.summary || p.description,
    description: (de && p.description_de) || p.description,
    story: (de && p.story_de) || p.story,
    highlight: (de && p.highlight_de) || p.highlight,
  };
}

export function eventText(e: CvEvent, locale: Locale) {
  const de = locale === 'de';
  return { title: (de && e.titleDe) || e.title, place: (de && e.placeDe) || e.place, description: (de && e.descriptionDe) || e.description };
}
