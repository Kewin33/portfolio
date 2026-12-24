import type { Metadata } from 'next';
import { getProjects, projectText, type Locale } from './content';
import { grouped } from './projectGroups';
import { buildNav, flatten, type NavNode } from './navigation';

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://portfolio-kewin33-dev.vercel.app';

/** The projects as part of the site map, sorted into folders. */
export async function projectNodes(): Promise<NavNode[]> {
  return grouped(await getProjects()).map(({ id, label, hint, projects }) => ({
    label, hint, href: `/projects#${id}`, group: true,
    children: projects.map((p) => {
      const [de, en] = [projectText(p, 'de'), projectText(p, 'en')];
      return { label: { de: de.title, en: en.title }, hint: { de: de.summary, en: en.summary }, href: `/projects/${p.slug}` };
    }),
  }));
}

/** Title and description of a page, taken from the site map. */
export async function pageMetadata(locale: Locale, path: string): Promise<Metadata> {
  const node = flatten(buildNav(await projectNodes())).find((n) => n.href === path);
  if (!node) return {};
  const title = node.label[locale];
  const description = node.hint[locale];
  return {
    title,
    description,
    alternates: { canonical: `/${locale}${path}`, languages: { de: `/de${path}`, en: `/en${path}` } },
    openGraph: { title, description, url: `/${locale}${path}` },
    ...((node.draft || node.access) && { robots: { index: false } }),
  };
}
