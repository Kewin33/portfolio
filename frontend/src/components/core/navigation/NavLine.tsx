"use client";

import { useLocale, useTranslations } from 'next-intl';
import { ChevronDown, Lock } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { hasAccess } from '@/lib/access';
import type { NavNode } from '@/lib/navigation';

type Props = {
  nodes: NavNode[];
  role: string | null;
  path: string;
  /** Hrefs from the top level down to the current page. */
  trail: string[];
  /** Hrefs of the opened branches, from the top level down. */
  open: string[];
  onToggle: (node: NavNode, level: number) => void;
  onNavigate: () => void;
  level?: number;
  /** Colour of the branch these pages are on. */
  branch?: string;
};

/** The main line is blue, every area gets the next colour. */
const BRANCHES = ['text-emerald-600 dark:text-emerald-400', 'text-amber-600 dark:text-amber-400', 'text-rose-600 dark:text-rose-400', 'text-cyan-600 dark:text-cyan-300', 'text-violet-600 dark:text-violet-400'];
const MAIN = 'text-blue-600 dark:text-blue-400';

/**
 * The menu as a line with stops. An opened stop branches off below itself, and
 * every stop of the levels above stays where it was.
 */
export default function NavLine({ nodes, role, path, trail, open, onToggle, onNavigate, level = 0, branch = MAIN }: Props) {
  const locale = useLocale() as 'de' | 'en';
  const t = useTranslations('Navigation');

  return (
    <ul className="relative">
      {nodes.map((node, index) => {
        const label = node.label[locale];
        const hint = <span className="block text-[13px] font-normal leading-snug text-slate-600 dark:text-slate-400">{node.hint[locale]}</span>;
        const locked = !hasAccess(role, node.access);
        const current = path === node.href;
        const onWay = trail.includes(node.href);
        const expanded = open[level] === node.href && !!node.children;
        const last = index === nodes.length - 1;
        const next = BRANCHES[(index + level) % BRANCHES.length];

        return (
          <li key={node.href} className="relative">
            {/* Line: runs on past an opened branch unless this is the last stop. */}
            <span aria-hidden className={`absolute left-[9px] w-1 rounded-full bg-current ${branch}`} style={{ top: index === 0 ? 20 : 0, ...(last ? { height: index === 0 ? 0 : 20 } : { bottom: 0 }) }} />
            <div className="relative flex min-h-14 items-center">
              <span
                aria-hidden
                className={`absolute left-[2px] top-[11px] z-10 h-[18px] w-[18px] rounded-full border-4 border-current transition-colors duration-200 ${locked ? 'border-dotted' : ''} ${branch} ${current ? 'bg-current' : 'bg-white dark:bg-slate-900'}`}
              />
              {locked ? (
                <span className="ml-8 flex flex-1 items-center justify-between gap-2 px-3 py-1.5 text-[17px] text-slate-600 dark:text-slate-400">
                  <span>{label}{hint}</span>
                  <Lock size={16} role="img" aria-label={t('locked')} />
                </span>
              ) : (
                <Link
                  href={node.href}
                  onClick={onNavigate}
                  aria-current={current ? 'page' : undefined}
                  className={`ml-8 flex min-h-11 flex-1 flex-col justify-center rounded-xl px-3 py-1.5 text-[17px] font-medium transition-all duration-200 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-900/20 dark:hover:text-blue-400 ${
                    onWay ? 'text-blue-700 dark:text-blue-300' : 'text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    {label}
                    {current && <span aria-hidden className="rounded bg-blue-600 px-1.5 font-mono text-[11px] font-semibold text-white dark:bg-blue-400 dark:text-slate-950">HEAD</span>}
                  </span>
                  {hint}
                </Link>
              )}
              {node.children && !locked && (
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-label={t(expanded ? 'collapse' : 'expand', { name: label })}
                  onClick={() => onToggle(node, level)}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <ChevronDown size={20} className={`transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`} />
                </button>
              )}
            </div>
            {expanded && node.children && (
              <div className="nav-branch relative pl-6">
                <svg aria-hidden width="28" height="38" viewBox="0 0 28 38" fill="none" className={`absolute left-[9px] top-[-14px] ${next}`}>
                  <path d="M2 0 C2 24 26 12 26 38" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                </svg>
                <NavLine nodes={node.children} role={role} path={path} trail={trail} open={open} onToggle={onToggle} onNavigate={onNavigate} level={level + 1} branch={next} />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
