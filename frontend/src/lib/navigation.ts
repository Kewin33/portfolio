import type { Access } from './access';
import { PROJECTS } from '@/modules';
import type { Localized } from '@/modules/types';

export type NavNode = { label: Localized; href: string; access?: Access; children?: NavNode[] };

const same = (text: string): Localized => ({ de: text, en: text });

/** The one description of the site. Sidebar, breadcrumbs and search read it. */
export const NAV: NavNode[] = [
  { label: { de: 'Startseite', en: 'Home' }, href: '/' },
  { label: same('CV'), href: '/cv' },
  {
    label: { de: 'Projekte', en: 'Projects' },
    href: '/projects',
    children: PROJECTS.map((p) => ({
      label: p.title,
      href: `/projects/${p.slug}`,
      access: p.status === 'draft' ? 'admin' : p.access,
    })),
  },
  {
    label: { de: 'Schach', en: 'Chess' },
    href: '/chess',
    children: [
      { label: { de: 'Analysebrett', en: 'Analysis board' }, href: '/chess/analysis' },
      { label: same('Puzzles'), href: '/chess/puzzles' },
      {
        label: { de: 'Schachfreizeit', en: 'Chess camp' },
        href: '/chess/kjem',
        children: [
          { label: same('Bingo'), href: '/chess/kjem/bingo-generator' },
          { label: same('Slideshow'), href: '/chess/kjem/slideshowmaker', access: 'admin' },
          {
            label: { de: 'Umfrage', en: 'Survey' },
            href: '/chess/kjem/umfrage',
            access: 'helper',
            children: [
              { label: { de: 'Auswertung', en: 'Analysis' }, href: '/chess/kjem/umfrage/auswertung', access: 'helper' },
              { label: { de: 'Eingeben', en: 'Data entry' }, href: '/chess/kjem/umfrage/eingeben', access: 'admin' },
              { label: { de: 'Schema', en: 'Schema' }, href: '/chess/kjem/umfrage/schema', access: 'admin' },
            ],
          },
        ],
      },
    ],
  },
  { label: { de: 'Zeitstrahl', en: 'Timeline' }, href: '/timeline', access: 'admin' },
  { label: { de: 'Musik', en: 'Music' }, href: '/music', access: 'admin' },
  { label: { de: 'Studium', en: 'Studies' }, href: '/studies', access: 'admin' },
  { label: { de: 'Hobbys', en: 'Hobbies' }, href: '/hobbies', access: 'admin' },
  { label: { de: 'Sport', en: 'Sports' }, href: '/sports', access: 'admin' },
];

/** All nodes from the top level down to the given page. */
export function trailTo(path: string, nodes: NavNode[] = NAV): NavNode[] {
  for (const node of nodes) {
    if (node.href === path) return [node];
    if (node.children && path.startsWith(`${node.href}/`)) {
      return [node, ...trailTo(path, node.children)];
    }
  }
  return [];
}
