"use client";

import { useEffect } from 'react';
import { usePathname } from '@/i18n/routing';
import { MODULES } from '@/modules';
import { moduleForPath } from '@/modules/types';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const APP = BASE.split('/').pop();

/** Runs inside a module and keeps it in step with the page around it. */
export default function EmbedBridge() {
  const path = usePathname();

  // Tell the core which page is open, so the address bar and breadcrumbs match.
  useEffect(() => {
    if (window.parent !== window) window.parent.postMessage({ type: 'module:path', path }, window.location.origin);
  }, [path]);

  useEffect(() => {
    const syncTheme = (e: StorageEvent) => {
      if (e.key === 'theme') document.documentElement.classList.toggle('dark', e.newValue === 'dark');
    };
    // Links to pages outside this module belong to the core.
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!link || link.target === '_blank' || link.origin !== window.location.origin) return;
      const full = link.pathname.startsWith(BASE) ? link.pathname.slice(BASE.length) : link.pathname;
      const target = full.replace(/^\/(de|en)(?=\/|$)/, '') || '/';
      if (moduleForPath(MODULES, target)?.app === APP) return;
      e.preventDefault();
      e.stopPropagation();
      window.parent.postMessage({ type: 'module:leave', path: target }, window.location.origin);
    };
    window.addEventListener('storage', syncTheme);
    document.addEventListener('click', onClick, true);
    return () => {
      window.removeEventListener('storage', syncTheme);
      document.removeEventListener('click', onClick, true);
    };
  }, []);

  return null;
}
