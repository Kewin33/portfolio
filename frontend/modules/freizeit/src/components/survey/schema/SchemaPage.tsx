"use client";

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { loadSchema, saveSchema } from '../api';
import FilePicker from '../FilePicker';
import type { Question } from '../types';
import { useSchemas } from '../useSchemas';
import NewSchemaDialog from './NewSchemaDialog';
import SchemaEditor from './SchemaEditor';

export default function SchemaPage() {
  const t = useTranslations('SurveyTool.schema');
  const { files, failed, reload } = useSchemas();
  const [open, setOpen] = useState<{ file: string; questions: Question[] } | null>(null);
  const [error, setError] = useState('');

  const load = async (file: string) => {
    setError('');
    try {
      setOpen({ file, questions: await loadSchema(file) });
    } catch {
      setError(t('loadError'));
    }
  };

  if (open) {
    return (
      <SchemaEditor
        filename={open.file}
        questions={open.questions}
        onChange={(questions) => setOpen({ file: open.file, questions })}
        onSave={async (data) => {
          await saveSchema({ filename: open.file, data });
          void reload();
        }}
        onBack={() => setOpen(null)}
      />
    );
  }

  return (
    <div className="space-y-4">
      {error && <p role="alert" className="text-center text-sm text-red-700 dark:text-red-300">{error}</p>}
      <FilePicker title={t('pickSchemaTitle')} files={files} failed={failed} onSelect={load} />
      <div className="flex justify-center">
        <NewSchemaDialog onCreate={(file) => setOpen({ file, questions: [] })} />
      </div>
    </div>
  );
}
