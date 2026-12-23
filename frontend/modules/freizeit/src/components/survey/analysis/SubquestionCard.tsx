"use client";

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { ChevronDown } from 'lucide-react';
import { muted } from '../styles';
import Bar from './Bar';
import { formatPercent, type Row } from './stats';

function Figure({ value, label }: { value: number | null; label: string }) {
  return (
    <span className="text-right">
      <span className="block font-mono text-sm">{value === null ? '–' : value.toFixed(2)}</span>
      <span className="block text-xs text-slate-600 dark:text-slate-300">{label}</span>
    </span>
  );
}

function Distribution({ row }: { row: Row }) {
  const t = useTranslations('SurveyTool.analysis');
  return (
    <div className="mt-3 space-y-2 border-t border-slate-200 pt-3 text-sm dark:border-slate-600">
      <p className={muted}>
        {t('total')}: <strong>{row.total}</strong>
        {row.topLabel && ` · ${t('top')}: ${row.topLabel}`}
      </p>
      {row.choices.map((label, i) => {
        const share = row.total ? row.counts[i] / row.total : 0;
        return (
          <div key={i} className="flex items-center gap-2">
            <span className="w-24 shrink-0 break-words sm:w-36">{label}</span>
            <Bar share={share} />
            <span className="w-8 text-right">{row.counts[i]}</span>
            <span className="w-14 text-right">{formatPercent(share)}</span>
          </div>
        );
      })}
      {row.comments.length > 0 && (
        <div>
          <p className="font-semibold">{t('comments')}</p>
          <ul className="list-inside list-disc">
            {row.comments.map((comment, i) => (
              <li key={i}>{comment}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/** Numeric questions show the rank and open on tap, the others show their distribution directly. */
export default function SubquestionCard({ row }: { row: Row }) {
  const t = useTranslations('SurveyTool.analysis');
  const [open, setOpen] = useState(false);
  const title = (
    <span className="min-w-0 font-medium">
      {row.label} <span className="text-xs text-slate-600 dark:text-slate-300">({row.total})</span>
    </span>
  );

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800">
      {row.numeric ? (
        <>
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="flex min-h-11 w-full items-center justify-between gap-3 text-left"
          >
            {title}
            <span className="flex shrink-0 items-center gap-3">
              <Figure value={row.mean} label={t('mean')} />
              <Figure value={row.sd} label={t('sd')} />
              <ChevronDown size={20} aria-hidden className={`transition-transform motion-reduce:transition-none ${open ? 'rotate-180' : ''}`} />
            </span>
          </button>
          <div className="mt-2 flex items-center gap-2 text-xs">
            <span>{t('rank')}</span>
            <Bar share={row.rank ?? 0} />
            <span className="w-12 text-right font-mono">{row.rank === null ? '–' : row.rank.toFixed(3)}</span>
          </div>
        </>
      ) : (
        <p>{title}</p>
      )}
      {(open || !row.numeric) && <Distribution row={row} />}
    </div>
  );
}
