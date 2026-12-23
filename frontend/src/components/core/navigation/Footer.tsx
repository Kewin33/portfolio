"use client";

import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/routing';
import { useSeason } from '@/lib/season';
import { MODULES } from '@/modules';
import { moduleForPath } from '@/modules/types';

const LINKS = [
  ['mailto:qingzhi1002@gmail.com', 'mail'],
  ['https://github.com/kewin33', 'GitHub'],
  ['https://www.linkedin.com/in/alexander-chen-021562372/', 'LinkedIn'],
  ['https://www.paypal.com/donate/?hosted_button_id=58GRMUE3NWYAG', 'donate'],
] as const;

const LINK = 'inline-flex min-h-11 items-center transition-colors hover:text-blue-700 hover:underline dark:hover:text-blue-300';

export default function Footer() {
  const t = useTranslations('Footer');
  const season = useSeason();
  const path = usePathname();
  // The hero has its own last line. The board and embedded tools fill the page.
  if (path === '/' || path === '/home' || moduleForPath(MODULES, path)) return null;

  return (
    <footer className="border-t border-slate-200 px-4 dark:border-slate-800 sm:px-6 md:px-10">
      {/* The space on the right and below belongs to the chat button. */}
      <div className="mx-auto flex max-w-7xl flex-col items-start gap-x-8 pb-20 pt-4 text-sm text-slate-600 dark:text-slate-300 sm:flex-row sm:items-center sm:pb-4 sm:pr-36 min-[1700px]:pr-0">
        <p className="py-2 sm:mr-auto">© {new Date().getFullYear()} Alexander Chen{season && <span className="ml-3 font-semibold text-blue-700 dark:text-teal-200">{t(season)}</span>}</p>
        <nav aria-label={t('label')} className="flex flex-wrap gap-x-6">
          {LINKS.map(([href, name]) => (
            <a
              key={href}
              href={href}
              {...(href.startsWith('http') && { target: '_blank', rel: 'noreferrer' })}
              className={LINK}
            >
              {name === 'mail' || name === 'donate' ? t(name) : name}
            </a>
          ))}
          <Link href="/impressum" className={LINK}>{t('imprint')}</Link>
          <Link href="/datenschutz" className={LINK}>{t('privacy')}</Link>
        </nav>
      </div>
    </footer>
  );
}
