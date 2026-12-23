import type { NextConfig } from 'next';
import path from 'node:path';
import createNextIntlPlugin from 'next-intl/plugin';

const basePath = '/modules/slideshow';

const config: NextConfig = {
  // Plain files: the core serves them from its own domain.
  output: 'export',
  basePath,
  reactCompiler: true,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  turbopack: { root: path.resolve(process.cwd(), '../..') },
};

export default createNextIntlPlugin('./src/i18n/request.ts')(config);
