"use client";

import { useTranslations } from 'next-intl';
import { FileJson } from 'lucide-react';
import CollectionGrid, { type CollectionItem } from '@/components/content/CollectionGrid';
import { muted } from './styles';

/** Tiles of the saved surveys, plus optional extra tiles. */
export default function FilePicker({ title, hint, files, failed, onSelect, extra = [] }: {
  title: string;
  hint?: string;
  files: string[] | null;
  failed: boolean;
  onSelect: (file: string) => void;
  extra?: CollectionItem[];
}) {
  const t = useTranslations('SurveyTool.files');
  if (files === null) return <p role="status" className={`text-center ${muted}`}>{t('loading')}</p>;

  const items: CollectionItem[] = [
    ...files.map((file) => ({
      id: file,
      title: file,
      onClick: () => onSelect(file),
      badgeIcon: <FileJson className="h-8 w-8" strokeWidth={1.5} aria-hidden />,
    })),
    ...extra,
  ];

  return (
    <section className="space-y-4">
      <div className="text-center">
        <h2 className="text-xl font-semibold">{title}</h2>
        {hint && <p className={muted}>{hint}</p>}
      </div>
      {failed && <p role="alert" className="text-center text-sm text-red-700 dark:text-red-300">{t('loadError')}</p>}
      {!failed && files.length === 0 && <p className={`text-center ${muted}`}>{t('none')}</p>}
      <CollectionGrid items={items} columns={4} />
    </section>
  );
}
