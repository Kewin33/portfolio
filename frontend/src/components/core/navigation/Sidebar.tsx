"use client";

import { useState } from 'react';
import { Menu } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { usePathname } from '@/i18n/routing';
import AccountControls from '@/components/core/auth/AccountControls';
import { Sheet } from '@/components/ui/Sheet';
import { useUser } from '@/hooks/auth/useUser';
import { NAV, trailTo, type NavNode } from '@/lib/navigation';
import NavLine from './NavLine';

export default function Sidebar({ floating = false }: { floating?: boolean }) {
  const t = useTranslations('Navigation');
  const { user } = useUser();
  const path = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [branches, setBranches] = useState<string[]>([]);
  const role = user?.role ?? null;

  const change = (next: boolean) => {
    // Start with the branch of the current page opened.
    if (next) setBranches(trailTo(path).filter((n) => n.children).map((n) => n.href));
    setIsOpen(next);
  };
  const toggle = (node: NavNode, level: number) =>
    setBranches((prev) => (prev[level] === node.href ? prev.slice(0, level) : [...prev.slice(0, level), node.href]));

  return (
    <Sheet
      open={isOpen}
      onOpenChange={change}
      title={t('portfolioTitle')}
      closeLabel={t('close')}
      trigger={
        <button
          type="button"
          aria-label={t('open')}
          className={
            floating
              ? 'fixed left-4 top-6 z-40 flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-white/80 text-slate-900 shadow-lg backdrop-blur-md transition-transform hover:scale-105 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 sm:left-6 md:left-10'
              : 'flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-900 transition-colors hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-800'
          }
        >
          <Menu size={24} />
        </button>
      }
    >
      {role && <p className="px-6 text-sm text-slate-600 dark:text-slate-300">{t('roleLabel')}: {role}</p>}
      <nav aria-label={t('label')} className="flex-1 overflow-y-auto px-5 py-4">
        <NavLine nodes={NAV} role={role} path={path} open={branches} onToggle={toggle} onNavigate={() => setIsOpen(false)} />
      </nav>
      <div className="border-t border-slate-200 p-5 dark:border-slate-800">
        <AccountControls variant="sidebar" className="text-left" />
      </div>
    </Sheet>
  );
}
