"use client";

import { ArrowRight, Grid3x3, MessageCircle, Puzzle, SquareActivity } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { useNav } from '@/components/core/SiteContext';
import { flatten } from '@/lib/navigation';
import { send } from '@/lib/signals';

const TOOLS = [['/chess/kjem/bingo-generator', Grid3x3], ['/chess/analysis', SquareActivity], ['/chess/puzzles', Puzzle]] as const;

/** For people who came to use something and not to read about Alex. */
export default function Tools() {
  const locale = useLocale() as 'de' | 'en';
  const t = useTranslations('Home');
  const nodes = flatten(useNav().nav);
  const row = 'group flex w-full items-center gap-4 py-5 text-left';
  const inside = (Icon: typeof Puzzle, label: string, hint: string) => (
    <>
      <Icon size={28} strokeWidth={1.6} className="shrink-0 text-blue-700 dark:text-teal-200" />
      <span className="min-w-0 flex-1">
        <span className="block text-xl font-semibold transition-colors group-hover:text-blue-700 dark:group-hover:text-teal-200">{label}</span>
        <span className="block text-slate-600 dark:text-slate-300">{hint}</span>
      </span>
      <ArrowRight size={20} className="shrink-0 text-blue-700 transition-transform duration-300 group-hover:translate-x-1 dark:text-teal-200" />
    </>
  );
  return (
    <ul className="grid gap-x-16 md:grid-cols-2">
      {TOOLS.map(([href, Icon]) => {
        const node = nodes.find((n) => n.href === href);
        return node && <li key={href} className="border-b border-slate-200 dark:border-slate-700"><Link href={href} className={row}>{inside(Icon, node.label[locale], node.hint[locale])}</Link></li>;
      })}
      <li className="border-b border-slate-200 dark:border-slate-700">
        <button type="button" onClick={() => send('chat')} className={row}>{inside(MessageCircle, t('askTitle'), t('askText'))}</button>
      </li>
    </ul>
  );
}
