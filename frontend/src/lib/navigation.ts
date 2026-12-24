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
  /** Planned but still empty: only the admin sees it. */
  soon?: boolean;
  /** A folder that is only a section of the page above it, like /projects#ai. */
  group?: boolean;
  /** Entrances and tools that belong to no branch. The explorer shows them without a line. */
  apart?: boolean;
  children?: NavNode[];
};

const same = (text: string): Localized => ({ de: text, en: text });
const soon = (href: string, de: string, en: string): NavNode => ({
  label: { de, en }, href, access: 'admin', soon: true, hint: { de: 'Kommt noch', en: 'Coming later' },
});

/** The one description of the site, also read by scripts/export-content.mjs. Sidebar, breadcrumbs, search and page titles read it. */
export const buildNav = (projects: NavNode[]): NavNode[] => [
  { label: { de: 'Über mich', en: 'About me' }, hint: { de: 'Wer ich bin, auf einen Blick', en: 'Who I am, at a glance' }, href: '/', apart: true },
  { label: same('Home'), hint: { de: 'Die ganze Seite als Schachpartie', en: 'The whole site as a game of chess' }, href: '/home', apart: true },
  { label: { de: 'Lebenslauf', en: 'CV' }, hint: { de: 'Studium, Arbeit und Preise, auch als PDF', en: 'Studies, work and awards, also as a PDF' }, href: '/cv' },
  { label: { de: 'Projekte', en: 'Projects' }, hint: { de: 'Was ich gebaut und erforscht habe', en: 'What I have built and researched' }, href: '/projects', children: projects },
  {
    label: { de: 'Spielwiese', en: 'Playground' }, hint: { de: 'Alles zum Ausprobieren und Benutzen', en: 'Everything to try and use' }, href: '/play',
    children: [
      {
        label: { de: 'Schach', en: 'Chess' }, hint: { de: 'Partien analysieren und Puzzles lösen', en: 'Analyse games and solve puzzles' }, href: '/play#chess', group: true,
        children: [
          { label: { de: 'Analysebrett', en: 'Analysis board' }, hint: { de: 'Stellung prüfen, Stockfish rechnet mit', en: 'Check a position with Stockfish' }, href: '/chess/analysis' },
          { label: same('Puzzles'), hint: { de: 'Meine Aufgaben, Zug für Zug', en: 'My puzzles, move by move' }, href: '/chess/puzzles' },
          { label: { de: 'Matt in einem Zug', en: 'Mate in one' }, hint: { de: 'Jeden Tag eine andere Stellung', en: 'A different position every day' }, href: '/chess/mate' },
        ],
      },
      {
        label: { de: 'Schachfreizeit', en: 'Chess camp' }, hint: { de: 'Werkzeuge für unsere Jugendfreizeiten', en: 'Tools for our youth camps' }, href: '/play#camp', group: true,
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
          { label: { de: 'Foto-Film', en: 'Photo film' }, hint: { de: 'Fotoordner wird Film, noch im Bau', en: 'Photo folder becomes a film, in progress' }, href: '/chess/kjem/slideshowmaker', access: 'admin', draft: true },
        ],
      },
      { ...soon('/play#hobbies', 'Hobbys', 'Hobbies'), group: true, children: [soon('/music', 'Musik', 'Music'), soon('/sports', 'Sport', 'Sports')] },
    ],
  },
  { label: { de: 'Verwaltung', en: 'Administration' }, hint: { de: 'Projekte, Lebenslauf und Rollen', en: 'Projects, CV and roles' }, href: '/admin', access: 'admin', draft: true, apart: true },
];

/** Without drafts and empty areas, unless the visitor is the admin. */
export const visibleNav = (nodes: NavNode[], role?: string | null): NavNode[] =>
  nodes
    .filter((n) => !(n.draft || n.soon) || hasAccess(role, 'admin'))
    .map((n) => (n.children ? { ...n, children: visibleNav(n.children, role) } : n));

/** All nodes from the top level down to the given page, or to the closest page above it. */
export function trailTo(path: string, nodes: NavNode[]): NavNode[] {
  let best: NavNode[] = [];
  const reach = (href?: string) => (href === path ? Infinity : href && href !== '/' && path.startsWith(`${href}/`) ? href.length : 0);
  const walk = (list: NavNode[], above: NavNode[]) => {
    for (const node of list) {
      const trail = [...above, node];
      if (reach(node.href) > reach(best.at(-1)?.href)) best = trail;
      walk(node.children ?? [], trail);
    }
  };
  walk(nodes, []);
  return best;
}

export const flatten = (nodes: NavNode[]): NavNode[] => nodes.flatMap((n) => [n, ...flatten(n.children ?? [])]);

/** Only what this visitor can really open. */
export const visibleTo = (nodes: NavNode[], role?: string | null): NavNode[] =>
  nodes.filter((n) => hasAccess(role, n.access)).map((n) => (n.children ? { ...n, children: visibleTo(n.children, role) } : n));
