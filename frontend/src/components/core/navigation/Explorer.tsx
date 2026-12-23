"use client";

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/routing';
import AccountControls from '@/components/core/auth/AccountControls';
import { useNav } from '@/components/core/SiteContext';
import { Sheet } from '@/components/ui/Sheet';
import { trailTo, type NavNode } from '@/lib/navigation';
import NavLine from './NavLine';

/** All pages as a Git graph. The simple way for everyone who does not want to play. */
export default function Explorer({ trigger }: { trigger: React.ReactNode }) {
  const t = useTranslations('Navigation');
  const footer = useTranslations('Footer');
  const { nav, role } = useNav();
  const path = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [branches, setBranches] = useState<string[]>([]);

  const change = (next: boolean) => {
    // Start with the branch of the current page opened.
    if (next) setBranches(trailTo(path, nav).filter((n) => n.children).map((n) => n.href));
    setIsOpen(next);
  };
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
        <NavLine nodes={nav} role={role} path={path} open={branches} onToggle={toggle} onNavigate={() => setIsOpen(false)} />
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
