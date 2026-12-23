"use client";

import { useState } from 'react';
import { Menu } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { usePathname } from '@/i18n/routing';
import AccountControls from '@/components/core/auth/AccountControls';
import { useNav } from '@/components/core/SiteContext';
import { Sheet } from '@/components/ui/Sheet';
import { trailTo, type NavNode } from '@/lib/navigation';
import NavLine from './NavLine';

export default function Sidebar() {
  const t = useTranslations('Navigation');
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
      trigger={
        <button type="button" aria-label={t('open')} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-900 transition-colors hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-800">
          <Menu size={24} />
        </button>
      }
    >
      <nav aria-label={t('label')} className="flex-1 overflow-y-auto px-5 py-4">
        <NavLine nodes={nav} role={role} path={path} open={branches} onToggle={toggle} onNavigate={() => setIsOpen(false)} />
      </nav>
      {/* On larger screens the header already shows these. */}
      <div className="border-t border-slate-200 p-3 dark:border-slate-800 sm:hidden">
        <AccountControls words />
      </div>
    </Sheet>
  );
}
