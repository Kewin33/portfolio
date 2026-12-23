import type { Localized } from '@/modules/types';
import { hasAccess, type Access } from './access.ts';

export type NavNode = {
  label: Localized;
  /** One line that says what waits there. */
  hint: Localized;
  href: string;
  access?: Access;
  /** Unfinished: hidden from everyone but the admin. */
  draft?: boolean;
  children?: NavNode[];
};

const same = (text: string): Localized => ({ de: text, en: text });
const draft = (href: string, de: string, en: string): NavNode => ({
  label: { de, en }, href, access: 'admin', draft: true, hint: { de: 'Noch leer, nur für dich', en: 'Still empty, only for you' },
});

/** The one description of the site, also read by scripts/export-content.mjs. Sidebar, breadcrumbs, search and page titles read it. */
export const buildNav = (projects: NavNode[]): NavNode[] => [
  { label: { de: 'Startseite', en: 'Home' }, hint: { de: 'Wer ich bin, in einer Minute', en: 'Who I am, in one minute' }, href: '/' },
  { label: { de: 'Projekte', en: 'Projects' }, hint: { de: 'Was ich gebaut und erforscht habe', en: 'What I have built and researched' }, href: '/projects', children: projects },
  { label: { de: 'Lebenslauf', en: 'CV' }, hint: { de: 'Studium, Arbeit und Preise, auch als PDF', en: 'Studies, work and awards, also as a PDF' }, href: '/cv' },
  {
    label: { de: 'Schach', en: 'Chess' }, hint: { de: 'Partien analysieren und Puzzles lösen', en: 'Analyse games and solve puzzles' }, href: '/chess',
    children: [
      { label: { de: 'Analysebrett', en: 'Analysis board' }, hint: { de: 'Stellung prüfen, Stockfish rechnet mit', en: 'Check a position with Stockfish' }, href: '/chess/analysis' },
      { label: same('Puzzles'), hint: { de: 'Meine Aufgaben, Zug für Zug', en: 'My puzzles, move by move' }, href: '/chess/puzzles' },
      {
        label: { de: 'Schachfreizeit', en: 'Chess camp' }, hint: { de: 'Werkzeuge für unsere Jugendfreizeiten', en: 'Tools for our youth camps' }, href: '/chess/kjem',
        children: [
          { label: { de: 'Bingo-Karten', en: 'Bingo cards' }, hint: { de: 'Bingokarten zum Kennenlernen drucken', en: 'Print get-to-know bingo cards' }, href: '/chess/kjem/bingo-generator' },
          {
            label: { de: 'Umfrage', en: 'Survey' }, hint: { de: 'Fragebögen auswerten, nur für Helfer', en: 'Analyse questionnaires, helpers only' }, href: '/chess/kjem/umfrage', access: 'helper',
            children: [
              { label: { de: 'Auswertung', en: 'Results' }, hint: { de: 'Antworten in Diagrammen', en: 'Answers as charts' }, href: '/chess/kjem/umfrage/auswertung', access: 'helper' },
              { label: { de: 'Eingeben', en: 'Data entry' }, hint: { de: 'Papierbögen übertragen', en: 'Type in paper forms' }, href: '/chess/kjem/umfrage/eingeben', access: 'admin' },
              { label: { de: 'Fragen', en: 'Questions' }, hint: { de: 'Fragebogen anlegen und ändern', en: 'Create and change a questionnaire' }, href: '/chess/kjem/umfrage/schema', access: 'admin' },
            ],
          },
          { ...draft('/chess/kjem/slideshowmaker', 'Foto-Film', 'Photo film'), hint: { de: 'Fotoordner wird Film, noch im Bau', en: 'Photo folder becomes a film, in progress' } },
        ],
      },
    ],
  },
  { label: { de: 'Verwaltung', en: 'Administration' }, hint: { de: 'Projekte, Lebenslauf und Rollen', en: 'Projects, CV and roles' }, href: '/admin', access: 'admin', draft: true },
  draft('/music', 'Musik', 'Music'),
  draft('/studies', 'Studium', 'Studies'),
  draft('/hobbies', 'Hobbys', 'Hobbies'),
  draft('/sports', 'Sport', 'Sports'),
];

/** Without drafts, unless the visitor is the admin. */
export const visibleNav = (nodes: NavNode[], role?: string | null): NavNode[] =>
  nodes
    .filter((n) => !n.draft || hasAccess(role, 'admin'))
    .map((n) => (n.children ? { ...n, children: visibleNav(n.children, role) } : n));

/** All nodes from the top level down to the given page. */
export function trailTo(path: string, nodes: NavNode[]): NavNode[] {
  for (const node of nodes) {
    if (node.href === path) return [node];
    if (node.children && path.startsWith(`${node.href}/`)) return [node, ...trailTo(path, node.children)];
  }
  return [];
}

export const flatten = (nodes: NavNode[]): NavNode[] => nodes.flatMap((n) => [n, ...flatten(n.children ?? [])]);
