import type { Access } from '@/lib/access';

export type Localized = { de: string; en: string };

export type ModuleDef = {
  slug: string;
  title: Localized;
  summary: Localized;
  access: Access;
  /** Drafts are visible to the admin only. */
  status: 'live' | 'draft';
} & (
  | {
      /** Own module from frontend/modules/<app>, served on this domain. */
      kind: 'module';
      app: string;
      /** Page paths that this module owns. */
      paths: string[];
    }
  | {
      /** Someone else's page, isolated: it gets no access to the login. */
      kind: 'embed';
      url: string;
    }
  | { kind: 'link'; url?: string }
);

export function moduleForPath(modules: ModuleDef[], path: string) {
  return modules.find(
    (m): m is Extract<ModuleDef, { kind: 'module' }> =>
      m.kind === 'module' && m.paths.some((p) => path === p || path.startsWith(`${p}/`))
  );
}
