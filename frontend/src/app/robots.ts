import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/metadata';

// Modules are only parts of pages and make no sense on their own in a search result.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', disallow: ['/modules/', '/api/'] }, sitemap: `${SITE_URL}/sitemap.xml` };
}
