"use client";

import { Mail, Github } from 'lucide-react';
import { usePathname } from '@/i18n/routing';
import { useLocale } from 'next-intl';
import { MODULES } from '@/modules';
import { moduleForPath } from '@/modules/types';
import AccountControls from '@/components/core/auth/AccountControls';

export default function Footer() {
  const year = new Date().getFullYear();
  const pathname = usePathname();
  const locale = useLocale();
  const isHome = pathname === '/';
  const donateLabel = locale === 'de' ? 'PayPal Spende' : 'PayPal Donate';

  // An embedded tool fills the page.
  const embedded = moduleForPath(MODULES, pathname) || MODULES.some((m) => m.kind === 'embed' && pathname === `/projects/${m.slug}`);
  if (embedded) return null;

  return (
    <footer className="w-full bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
      <div className="max-w-6xl mx-auto flex flex-col gap-4 px-6 pb-20 pt-6">
        {isHome && (
          <div className="w-full flex justify-center md:justify-end">
            <AccountControls variant="footer" />
          </div>
        )}

        <div className="w-full text-sm text-slate-700 dark:text-slate-300 text-left">
          © {year} Alexander Chen — All rights reserved.
        </div>

        <nav className="flex w-full flex-wrap items-center justify-end gap-x-4 gap-y-1 text-sm">
          <a
            href="https://www.paypal.com/donate/?hosted_button_id=58GRMUE3NWYAG"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1 rounded-md border border-blue-300 bg-blue-50 px-2.5 py-1 text-blue-700 transition-colors hover:bg-blue-100 dark:border-blue-700 dark:bg-blue-950/40 dark:text-blue-200 dark:hover:bg-blue-900/40"
          >
            {donateLabel}
          </a>
          <a
            href="mailto:qingzhi1002@gmail.com"
            className="inline-flex min-h-11 items-center gap-1 px-1 text-slate-600 dark:text-slate-300 hover:underline"
          >
            <Mail size={14} />
            Contact
          </a>
          <a
            href="https://github.com/kewin33"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1 px-1 text-slate-600 dark:text-slate-300 hover:underline"
          >
            <Github size={14} />
            GitHub
          </a>
        </nav>
      </div>
    </footer>
  );
}
