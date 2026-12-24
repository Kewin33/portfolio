import type { MetadataRoute } from 'next';
import { projectNodes, SITE_URL } from '@/lib/metadata';
import { buildNav, flatten } from '@/lib/navigation';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = flatten(buildNav(await projectNodes())).filter((n) => !n.access && !n.draft && !n.group);
  const address = (locale: string, href: string) => `${SITE_URL}/${locale}${href === '/' ? '' : href}`;
  return pages.map(({ href }) => ({ url: address('en', href), alternates: { languages: { en: address('en', href), de: address('de', href) } } }));
}
