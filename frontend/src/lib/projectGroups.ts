import type { Localized } from '@/modules/types';
import type { Project } from './content';

/** The folders below "Projects". A project nobody sorted yet counts as a web app. */
export const PROJECT_GROUPS: { id: string; label: Localized; hint: Localized; slugs: string[] }[] = [
  {
    id: 'ai', label: { de: 'KI & Forschung', en: 'AI & research' }, slugs: ['llm-mit-fhe', 'bachelorarbeit', 'ultimate-tic-tac-toe'],
    hint: { de: 'Verschlüsselte Sprachmodelle, Agenten, Reinforcement Learning', en: 'Encrypted language models, agents, reinforcement learning' },
  },
  {
    id: 'robotics', label: { de: 'Robotik', en: 'Robotics' }, slugs: ['imdl', 'micromouse'],
    hint: { de: 'Roboter, die sich selbst zurechtfinden', en: 'Robots that find their own way' },
  },
  {
    id: 'web', label: { de: 'Web-Apps', en: 'Web apps' }, slugs: [],
    hint: { de: 'Vom Datenmodell bis zum Betrieb selbst gebaut', en: 'Built from the data model to hosting' },
  },
];

const groupOf = (slug: string) => PROJECT_GROUPS.find((g) => g.slugs.includes(slug))?.id ?? 'web';

export const grouped = (projects: Project[]) =>
  PROJECT_GROUPS.map((g) => ({ ...g, projects: projects.filter((p) => groupOf(p.slug) === g.id) })).filter((g) => g.projects.length > 0);
