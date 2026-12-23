import type { Access } from '@/lib/access';

export type Localized = { de: string; en: string };

/** An own small app from frontend/modules/<app>, served on this domain. */
export type ModuleDef = {
  app: string;
  title: Localized;
  /** Pages that this app owns. */
  paths: string[];
  access: Access;
  /** Drafts are visible to the admin only. */
  status: 'live' | 'draft';
};

export const moduleForPath = (modules: ModuleDef[], path: string) =>
  modules.find((m) => m.paths.some((p) => path === p || path.startsWith(`${p}/`)));
