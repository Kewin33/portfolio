"use client";

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { ArrowLeft, Save } from 'lucide-react';
import { loadSchema, saveSchema } from '../api';
import FilePicker from '../FilePicker';
import { useSchemas } from '../useSchemas';
import { input, muted, primary, secondary } from '../styles';
import QuestionList, { type Entry } from './QuestionList';
import VoiceHelp from './VoiceHelp';

export default function DataEntry() {
  const t = useTranslations('SurveyTool.data');
  const { files, failed, reload } = useSchemas();
  const [open, setOpen] = useState<{ file: string; entries: Entry[] } | null>(null);
  const [filename, setFilename] = useState('');
  const [notice, setNotice] = useState<{ text: string; error?: boolean } | null>(null);

  const load = async (file: string) => {
    setNotice(null);
    try {
      const questions = await loadSchema(file);
      setOpen({ file, entries: questions.map((question, id) => ({ id, question })) });
      setFilename(file);
    } catch {
      setNotice({ text: t('loadError'), error: true });
    }
  };

  const save = async () => {
    if (!open) return;
    if (!filename.trim()) return setNotice({ text: t('missingFilename'), error: true });
    try {
      const { file } = await saveSchema({ oldFilename: open.file, filename, data: open.entries.map((e) => e.question) });
      setOpen((current) => current && { ...current, file });
      setFilename(file);
      setNotice({ text: t('saved') });
      void reload();
    } catch {
      setNotice({ text: t('saveError'), error: true });
    }
  };

  const message = notice && (
    <p
      role={notice.error ? 'alert' : 'status'}
      className={`text-center text-sm ${notice.error ? 'text-red-700 dark:text-red-300' : 'text-green-700 dark:text-green-300'}`}
    >
      {notice.text}
    </p>
  );

  if (!open) {
    return (
      <div className="space-y-4">
        {message}
        <FilePicker title={t('pickSchemaTitle')} files={files} failed={failed} onSelect={load} />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <label className="min-w-0 flex-1 text-sm font-medium">
          {t('filenameLabel')}
          <input type="text" value={filename} onChange={(e) => setFilename(e.target.value)} className={`${input} mt-1 block w-full max-w-sm`} />
        </label>
        <VoiceHelp />
      </div>

      {open.entries.length === 0 ? (
        <p className={`text-center ${muted}`}>{t('noQuestions')}</p>
      ) : (
        <QuestionList
          entries={open.entries}
          onChange={(update) => {
            setNotice(null);
            setOpen((current) => current && { ...current, entries: update(current.entries) });
          }}
        />
      )}

      {message}
      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" onClick={save} className={primary}>
          <Save size={16} aria-hidden />
          {t('saveButton')}
        </button>
        <button type="button" onClick={() => setOpen(null)} className={secondary}>
          <ArrowLeft size={16} aria-hidden />
          {t('backButton')}
        </button>
      </div>
    </div>
  );
}
