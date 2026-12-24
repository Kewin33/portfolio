"use client";

import { useEffect, useEffectEvent, useState } from 'react';
import { LayoutGrid, Settings, UserRound, type LucideIcon } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/routing';
import AccountControls from '@/components/core/auth/AccountControls';
import { useNav } from '@/components/core/SiteContext';
import { Sheet } from '@/components/ui/Sheet';
import { trailTo, type NavNode } from '@/lib/navigation';
import { listen } from '@/lib/signals';
import NavLine from './NavLine';

const APART: Record<string, LucideIcon> = { '/': UserRound, '/home': LayoutGrid };

/** All pages as a Git graph. The simple way for everyone who does not want to play. */
export default function Explorer({ trigger }: { trigger: React.ReactNode }) {
  const t = useTranslations('Navigation');
  const footer = useTranslations('Footer');
  const locale = useLocale() as 'de' | 'en';
  const { nav, role } = useNav();
  const path = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [branches, setBranches] = useState<string[]>([]);

  const change = (next: boolean) => {
    // Start with the branch of the current page opened.
    if (next) setBranches(trailTo(path, nav).filter((n) => n.children).map((n) => n.href));
    setIsOpen(next);
  };
  const receive = useEffectEvent(() => change(!isOpen));
  useEffect(() => listen('explorer', receive), []);
  const toggle = (node: NavNode, level: number) =>
    setBranches((prev) => (prev[level] === node.href ? prev.slice(0, level) : [...prev.slice(0, level), node.href]));

  return (
    <Sheet
      open={isOpen}
      onOpenChange={change}
      title={t('title')}
      closeLabel={t('close')}
      trigger={trigger}
    >
      <nav aria-label={t('label')} className="flex-1 overflow-y-auto px-5 py-4">
        {/* Entrances stand on their own, only real areas hang on the line. */}
        <ul className="mb-4 grid grid-cols-2 gap-2 border-b border-slate-200 pb-4 dark:border-slate-800">
          {nav.filter((n) => n.apart).map((n) => {
            const Icon = APART[n.href] ?? Settings;
            return (
              <li key={n.href}>
                <Link href={n.href} onClick={() => setIsOpen(false)} aria-current={path === n.href ? 'page' : undefined} className="flex min-h-12 items-center gap-2.5 rounded-xl bg-slate-100 px-3.5 font-medium transition-colors hover:bg-blue-50 hover:text-blue-700 aria-[current=page]:text-blue-700 dark:bg-slate-800 dark:hover:bg-blue-900/40 dark:hover:text-blue-200 dark:aria-[current=page]:text-blue-300">
                  <Icon size={18} className="shrink-0" />{n.label[locale]}
                </Link>
              </li>
            );
          })}
        </ul>
        <NavLine nodes={nav.filter((n) => !n.apart)} role={role} path={path} trail={trailTo(path, nav).map((n) => n.href)} open={branches} onToggle={toggle} onNavigate={() => setIsOpen(false)} />
      </nav>
      {/* On larger screens the header already shows these. */}
      <div className="border-t border-slate-200 p-3 dark:border-slate-800 sm:hidden">
        <AccountControls words />
      </div>
      <p className="flex gap-5 border-t border-slate-200 px-6 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-300">
        <Link href="/impressum" onClick={() => setIsOpen(false)} className="inline-flex min-h-11 items-center hover:underline">{footer('imprint')}</Link>
        <Link href="/datenschutz" onClick={() => setIsOpen(false)} className="inline-flex min-h-11 items-center hover:underline">{footer('privacy')}</Link>
      </p>
    </Sheet>
  );
}
