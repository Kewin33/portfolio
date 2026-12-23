'use client';

import { useLocale, useTranslations } from 'next-intl';
import { ChevronRight } from 'lucide-react';
import { Link, usePathname } from '@/i18n/routing';
import { NAV, trailTo } from '@/lib/navigation';

export default function Breadcrumb() {
  const path = usePathname();
  const locale = useLocale() as 'de' | 'en';
  const t = useTranslations('Breadcrumb');

  const trail = trailTo(path).map((n) => ({ label: n.label[locale], href: n.href }));
  if (trail.length === 0) {
    const last = path.split('/').filter(Boolean).pop() ?? '';
    trail.push({ label: last.charAt(0).toUpperCase() + last.slice(1), href: path });
  }
  const crumbs = [{ label: NAV[0].label[locale], href: '/' }, ...trail];

  return (
    <nav aria-label={t('ariaLabel')} className="flex min-w-0 items-center text-sm text-slate-600 dark:text-slate-300">
      {crumbs.map((crumb, i) => {
        const last = i === crumbs.length - 1;
        return (
          // Phones show the last two levels only.
          <span key={crumb.href} className={`min-w-0 items-center ${i < crumbs.length - 2 ? 'hidden sm:flex' : 'flex'}`}>
            {i > 0 && <ChevronRight size={14} className="mx-1 shrink-0 text-slate-600 dark:text-slate-300" />}
            {last ? (
              <span aria-current="page" className="truncate font-medium text-slate-900 dark:text-slate-100">{crumb.label}</span>
            ) : (
              <Link href={crumb.href} className="truncate rounded transition-colors hover:text-blue-600 dark:hover:text-blue-400">{crumb.label}</Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
