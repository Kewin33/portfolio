"use client";

import { useTranslations } from 'next-intl';
import { BarChart3, Compass, LayoutGrid, PencilLine, Workflow } from 'lucide-react';
import { Link, usePathname } from '@/i18n/routing';
import { useUser } from '@/hooks/auth/useUser';
import { hasAccess } from '@/lib/access';
import { secondary } from './styles';

const ITEMS = [
  { href: '/chess/kjem/umfrage', key: 'dashboard', Icon: LayoutGrid, access: 'public' },
  { href: '/chess/kjem/umfrage/auswertung', key: 'analysis', Icon: BarChart3, access: 'public' },
  { href: '/chess/kjem/umfrage/eingeben', key: 'data', Icon: PencilLine, access: 'admin' },
  { href: '/chess/kjem/umfrage/schema', key: 'schema', Icon: Workflow, access: 'admin' },
  { href: '/chess/kjem', key: 'backToKjem', Icon: Compass, access: 'public' },
] as const;

export default function SurveyQuickNav() {
  const t = useTranslations('SurveyTool.nav');
  const path = usePathname();
  const { user } = useUser();

  return (
    <nav className="flex flex-wrap justify-center gap-2" aria-label={t('label')}>
      {ITEMS.filter((item) => hasAccess(user?.role, item.access)).map(({ href, key, Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={path === href ? 'page' : undefined}
          className={`${secondary} rounded-full aria-[current=page]:border-blue-600 aria-[current=page]:bg-blue-100 aria-[current=page]:text-blue-800 dark:aria-[current=page]:bg-blue-900 dark:aria-[current=page]:text-blue-100`}
        >
          <Icon size={16} aria-hidden />
          {t(key)}
        </Link>
      ))}
    </nav>
  );
}
