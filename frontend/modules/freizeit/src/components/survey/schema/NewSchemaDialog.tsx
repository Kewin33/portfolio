"use client";

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Plus } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { input, primary } from '../styles';

export default function NewSchemaDialog({ onCreate }: { onCreate: (filename: string) => void }) {
  const t = useTranslations('SurveyTool.schema');
  const [filename, setFilename] = useState('');

  return (
    <Modal
      title={t('createNewSchema')}
      closeLabel={t('cancel')}
      trigger={
        <button type="button" className={primary}>
          <Plus size={16} aria-hidden />
          {t('createNewSchema')}
        </button>
      }
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (filename.trim()) onCreate(filename.trim());
        }}
        className="space-y-3"
      >
        <input
          type="text"
          required
          aria-label={t('filenamePlaceholder')}
          placeholder={t('filenamePlaceholder')}
          value={filename}
          onChange={(e) => setFilename(e.target.value)}
          className={`${input} w-full`}
        />
        <div className="flex justify-end">
          <button type="submit" className={primary}>{t('create')}</button>
        </div>
      </form>
    </Modal>
  );
}
