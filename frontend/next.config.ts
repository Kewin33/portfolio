import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';

const nextConfig: NextConfig = {
  reactCompiler: true,
  turbopack: {
    root: './',
  },
  // Short addresses to type or to put on a poster.
  async redirects() {
    return Object.entries({
      '/bingo': '/chess/kjem/bingo-generator',
      '/umfrage': '/chess/kjem/umfrage',
      '/analyse': '/chess/analysis',
      '/analysis': '/chess/analysis',
      '/puzzles': '/chess/puzzles',
      '/lebenslauf': '/de/cv',
      '/:locale(de|en)/about': '/:locale#about',
    }).map(([source, destination]) => ({ source, destination, permanent: false }));
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${BACKEND_URL}/api/:path*`,
      },
      {
        // Modules are plain files in public/modules, see scripts/build-modules.mjs.
        source: '/modules/:app/:path*',
        destination: '/modules/:app/:path*.html',
      },
    ];
  },
};

export default withNextIntl(nextConfig);
