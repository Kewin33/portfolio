import type { NavNode } from './navigation';

/** The site map as folders and files, for the terminal. */
export type Folder = { name: string; href: string; label: string; children: Folder[] };

const fileName = (label: string) =>
  label.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').split(':')[0].replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const folder = (n: NavNode, locale: 'de' | 'en'): Folder => ({ name: fileName(n.label[locale]), href: n.href, label: n.label[locale], children: (n.children ?? []).map((c) => folder(c, locale)) });

export const rootFolder = (nav: NavNode[], locale: 'de' | 'en'): Folder => ({ name: '~', href: '/home', label: 'Home', children: nav.filter((n) => n.href !== '/home').map((n) => folder(n, locale)) });

/** Follows a path like "../schach/puzzles". Null if there is no such place. */
export function follow(root: Folder, from: string[], path: string): string[] | null {
  const at = /^[~/]/.test(path) ? [] : [...from];
  for (const part of path.replace(/^~/, '').split('/').filter((p) => p && p !== '.')) {
    if (part === '..') at.pop();
    else {
      const next = find(root, at)?.children.find((c) => c.name === part.toLowerCase());
      if (!next) return null;
      at.push(next.name);
    }
  }
  return at;
}

export const find = (root: Folder, path: string[]): Folder | undefined => path.reduce<Folder | undefined>((f, name) => f?.children.find((c) => c.name === name), root);

export const listing = (f: Folder) => f.children.map((c) => (c.children.length ? `${c.name}/` : c.name)).join('   ');

export const tree = (f: Folder, indent = ''): string =>
  f.children.map((c, i) => {
    const last = i === f.children.length - 1;
    return `${indent}${last ? '└─ ' : '├─ '}${c.name}${c.children.length ? `/\n${tree(c, `${indent}${last ? '   ' : '│  '}`)}` : ''}`;
  }).join('\n');
