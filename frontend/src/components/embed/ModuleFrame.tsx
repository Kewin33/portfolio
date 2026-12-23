"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/routing';
import { moduleForPath } from '@/modules/types';
import { MODULES } from '@/modules';
import EmbedTag from './EmbedTag';

type Props = { title: string; className?: string } & (
  /** Own app from frontend/modules. */
  | { app: string; url?: never }
  /** Someone else's page, isolated: it gets no access to the login. */
  | { url: string; app?: never }
);

export default function ModuleFrame({ title, app, url, className = 'h-[calc(100dvh-3.5rem)]' }: Props) {
  const locale = useLocale();
  const t = useTranslations('Module');
  const path = usePathname();
  const router = useRouter();
  const frame = useRef<HTMLIFrameElement | null>(null);
  const [loaded, setLoaded] = useState(false);
  // Not in the server HTML: the frame could finish before React listens for it.
  const inBrowser = useSyncExternalStore(() => () => {}, () => true, () => false);
  // Where the module itself went. The frame reloads only when the core navigates elsewhere.
  const inside = useRef(path);
  const [target, setTarget] = useState({ path, visit: 0 });

  useEffect(() => {
    if (path !== inside.current) {
      inside.current = path;
      setLoaded(false);
      setTarget((t) => ({ path, visit: t.visit + 1 }));
    }
  }, [path]);

  useEffect(() => {
    if (!app) return;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return;
      const { type, path: next } = (e.data ?? {}) as { type?: string; path?: string };
      if (typeof next !== 'string' || !next.startsWith('/') || next.startsWith('//')) return;
      if (type === 'module:leave') router.push(next);
      if (type === 'module:path' && next !== inside.current && moduleForPath(MODULES, next)?.app === app) {
        inside.current = next;
        // null lets Next pick up the new address for breadcrumbs and sidebar.
        window.history.replaceState(null, '', `/${locale}${next}`);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [locale, app, router]);

  const address = app ? `/modules/${app}/${locale}${target.path}` : url;
  return (
    <div className={`relative w-full ${className}`}>
      {/* Own modules carry the tag in the header, where no dialog of theirs can end up below it. */}
      {url && <EmbedTag href={url} className="absolute right-6 top-3 z-20" />}
      {!loaded && (
        <div role="status" className="absolute inset-0 flex items-center justify-center gap-3 text-slate-600 dark:text-slate-300">
          <span aria-hidden className="h-3 w-3 animate-pulse rounded-full bg-blue-600" />
          {t('loading', { name: title })}
        </div>
      )}
      {inBrowser && <iframe
        // A new frame for every visit: the same address again would not load, and so never finish.
        key={target.visit}
        ref={frame}
        title={title}
        src={address}
        // Foreign pages keep their own origin, so they never see the login of this site.
        sandbox={app ? undefined : 'allow-scripts allow-same-origin allow-forms allow-popups'}
        referrerPolicy={app ? undefined : 'no-referrer'}
        onLoad={() => setLoaded(true)}
        className={`h-full w-full border-0 transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`}
      />}
    </div>
  );
}
