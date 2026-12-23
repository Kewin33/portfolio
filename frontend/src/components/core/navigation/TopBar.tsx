'use client';

import { usePathname } from '@/i18n/routing';
import Breadcrumb from '@/components/core/layout/Breadcrumb';
import AccountControls from '@/components/core/auth/AccountControls';
import Sidebar from './Sidebar';

export default function TopBar() {
  const pathname = usePathname();

  if (pathname === '/') return <Sidebar floating />;

  return (
    <div className="sticky top-0 z-40 h-14 border-b border-slate-200 bg-white/85 px-2 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/85 md:px-4">
      <div className="flex h-full items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1">
          <Sidebar />
          <Breadcrumb />
        </div>
        <div className="hidden shrink-0 sm:block">
          <AccountControls variant="topbar" />
        </div>
      </div>
    </div>
  );
}
