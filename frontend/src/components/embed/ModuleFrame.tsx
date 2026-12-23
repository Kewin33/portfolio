"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/routing';
import { moduleForPath, type ModuleDef } from '@/modules/types';
import { MODULES } from '@/modules';

type Embedded = Exclude<ModuleDef, { kind: 'link' }>;

export default function ModuleFrame({ module }: { module: Embedded }) {
  const locale = useLocale() as 'de' | 'en';
  const t = useTranslations('Module');
  const path = usePathname();
  const router = useRouter();
  const frame = useRef<HTMLIFrameElement | null>(null);
  const [loaded, setLoaded] = useState(false);
  // Not in the server HTML: the frame could finish before React listens for it.
  const inBrowser = useSyncExternalStore(() => () => {}, () => true, () => false);
  // Where the module itself went. The frame reloads only when the core navigates elsewhere.
  const inside = useRef(path);
  const [src, setSrc] = useState(path);

  useEffect(() => {
    if (path !== inside.current) {
      inside.current = path;
      setLoaded(false);
      setSrc(path);
    }
  }, [path]);

  useEffect(() => {
    if (module.kind !== 'module') return;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return;
      const { type, path: next } = (e.data ?? {}) as { type?: string; path?: string };
      if (typeof next !== 'string' || !next.startsWith('/') || next.startsWith('//')) return;
      if (type === 'module:leave') router.push(next);
      if (type === 'module:path' && next !== inside.current && moduleForPath(MODULES, next)?.app === module.app) {
        inside.current = next;
        // null lets Next pick up the new address for breadcrumbs and sidebar.
        window.history.replaceState(null, '', `/${locale}${next}`);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [locale, module, router]);

  const own = module.kind === 'module';
  return (
    <div className="relative h-[calc(100dvh-3.5rem)] w-full">
      {!loaded && (
        <div role="status" className="absolute inset-0 flex items-center justify-center gap-3 text-slate-600 dark:text-slate-300">
          <span aria-hidden className="h-3 w-3 animate-pulse rounded-full bg-blue-600" />
          {t('loading', { name: module.title[locale] })}
        </div>
      )}
      {inBrowser && <iframe
        ref={frame}
        title={module.title[locale]}
        src={own ? `/modules/${module.app}/${locale}${src}` : module.url}
        // Foreign pages keep their own origin, so they never see the login of this site.
        sandbox={own ? undefined : 'allow-scripts allow-same-origin allow-forms allow-popups'}
        referrerPolicy={own ? undefined : 'no-referrer'}
        onLoad={() => setLoaded(true)}
        className={`h-full w-full border-0 transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`}
      />}
    </div>
  );
}
