"use client";

import { ArrowRight, Lock } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { useNav } from '@/components/core/SiteContext';
import { hasAccess } from '@/lib/access';
import { flatten, type NavNode } from '@/lib/navigation';

export type PageLink = { href: string; label: string; hint: string; locked?: boolean };

/** Pages to choose from, in plain words. */
export function LinkList({ links }: { links: PageLink[] }) {
  return (
    <ul className="mx-auto max-w-3xl divide-y divide-slate-200 dark:divide-slate-700">
      {links.map(({ href, label, hint, locked }) => (
        <li key={href}>
          <Link href={locked ? '/login' : href} className="group flex min-h-20 items-center gap-4 py-5">
            <span className="min-w-0 flex-1">
              <span className="block text-2xl font-semibold transition-colors group-hover:text-blue-700 dark:group-hover:text-teal-200">{label}</span>
              <span className="mt-0.5 block text-lg text-slate-600 dark:text-slate-300">{hint}</span>
            </span>
            {locked && <Lock size={18} className="shrink-0 text-slate-500 dark:text-slate-400" />}
            <ArrowRight size={22} className="shrink-0 text-blue-700 transition-transform duration-300 group-hover:translate-x-1 dark:text-teal-200" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Everything below a page of the site map. Folders become sections with a heading. */
export default function PageList({ below }: { below: string }) {
  const locale = useLocale() as 'de' | 'en';
  const t = useTranslations('Navigation');
  const { nav, role } = useNav();
  const children = flatten(nav).find((n) => n.href === below)?.children ?? [];
  const link = (n: NavNode): PageLink => {
    const locked = !hasAccess(role, n.access);
    return { href: n.href, label: n.label[locale], hint: locked ? `${n.hint[locale]} (${t('locked')})` : n.hint[locale], locked };
  };
  return (
    <>
      {children.filter((n) => n.group).map((n) => (
        <section key={n.href} id={n.href.split('#')[1]} className="mx-auto w-full max-w-3xl scroll-mt-20">
          <h2 className="text-3xl font-bold text-blue-700 dark:text-teal-200">{n.label[locale]}</h2>
          <p className="mb-2 mt-1 text-lg text-slate-600 dark:text-slate-300">{n.hint[locale]}</p>
          <LinkList links={(n.children ?? []).map(link)} />
        </section>
      ))}
      {children.some((n) => !n.group) && <LinkList links={children.filter((n) => !n.group).map(link)} />}
    </>
  );
}
