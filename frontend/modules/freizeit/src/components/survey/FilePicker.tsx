"use client";

import { ArrowRight, FileText } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { muted } from './styles';

/** The saved surveys as a list to choose from. */
export default function FilePicker({ title, hint, files, failed, onSelect }: {
  title: string;
  hint?: string;
  files: string[] | null;
  failed: boolean;
  onSelect: (file: string) => void;
}) {
  const t = useTranslations('SurveyTool.files');
  if (files === null) return <p role="status" className={`text-center ${muted}`}>{t('loading')}</p>;

  return (
    <section className="mx-auto max-w-2xl space-y-4">
      <h2 className="text-xl font-semibold">{title}</h2>
      {hint && <p className={muted}>{hint}</p>}
      {failed && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{t('loadError')}</p>}
      {!failed && files.length === 0 && <p className={muted}>{t('none')}</p>}
      <ul className="divide-y divide-slate-200 dark:divide-slate-700">
        {files.map((file) => (
          <li key={file}>
            <button type="button" onClick={() => onSelect(file)} className="group flex min-h-14 w-full items-center gap-3 text-left text-lg transition-colors hover:text-blue-700 dark:hover:text-teal-200">
              <FileText size={20} className="shrink-0 text-blue-700 dark:text-teal-200" />
              <span className="min-w-0 flex-1 truncate">{file}</span>
              <ArrowRight size={18} className="shrink-0 transition-transform group-hover:translate-x-1" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
