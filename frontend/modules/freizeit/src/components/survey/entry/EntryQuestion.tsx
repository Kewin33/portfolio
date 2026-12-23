"use client";

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import type { DraggableProvided } from '@hello-pangea/dnd';
import { Check, ChevronDown, ChevronRight, GripVertical, Pencil, Trash2 } from 'lucide-react';
import type { Question } from '../types';
import { heading, iconButton, input } from '../styles';
import MultipleChoiceTable from './MultipleChoiceTable';
import SingleChoiceTable from './SingleChoiceTable';
import TextResults from './TextResults';

export default function EntryQuestion({ question, number, drag, voiceActive, onChange, onDelete, onVoiceEnd }: {
  question: Question;
  number: number;
  drag: DraggableProvided;
  voiceActive: boolean;
  onChange: (question: Question) => void;
  onDelete: () => void;
  onVoiceEnd: () => void;
}) {
  const t = useTranslations('SurveyTool.data');
  const [title, setTitle] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState(false);
  const box = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (voiceActive) box.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [voiceActive]);

  const saveTitle = (event: React.FormEvent) => {
    event.preventDefault();
    if (title !== null) onChange({ ...question, question: title });
    setTitle(null);
  };

  const table = {
    question,
    onChange: (results: unknown[]) => onChange({ ...question, results }),
    autoStartVoice: voiceActive,
    onVoiceEnd,
  };

  return (
    <div
      ref={(el) => {
        drag.innerRef(el);
        box.current = el;
      }}
      {...drag.draggableProps}
      className={`rounded-2xl border p-3 sm:p-4 ${
        voiceActive
          ? 'border-amber-500 bg-amber-50 dark:bg-slate-900'
          : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900'
      }`}
    >
      <div className="flex items-center gap-1">
        <div {...drag.dragHandleProps} aria-label={t('moveQuestion', { n: number })} className={`${iconButton} cursor-grab`}>
          <GripVertical size={18} aria-hidden />
        </div>
        {title === null ? (
          <>
            <h2 className={`${heading} min-w-0 flex-1 break-words`}>{number}. {question.question}</h2>
            <button type="button" aria-label={t('editQuestion', { n: number })} onClick={() => setTitle(question.question)} className={iconButton}>
              <Pencil size={18} aria-hidden />
            </button>
          </>
        ) : (
          <form onSubmit={saveTitle} className="flex min-w-0 flex-1 gap-1">
            <input
              type="text"
              autoFocus
              aria-label={t('editQuestion', { n: number })}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={`${input} min-w-0 flex-1`}
            />
            <button type="submit" aria-label={t('applyQuestion')} className={iconButton}>
              <Check size={18} aria-hidden />
            </button>
          </form>
        )}
        <button
          type="button"
          aria-expanded={!collapsed}
          aria-label={collapsed ? t('expand') : t('collapse')}
          onClick={() => setCollapsed(!collapsed)}
          className={iconButton}
        >
          {collapsed ? <ChevronRight size={20} aria-hidden /> : <ChevronDown size={20} aria-hidden />}
        </button>
        <button type="button" aria-label={t('deleteQuestion')} onClick={onDelete} className={`${iconButton} !text-red-700 dark:!text-red-400`}>
          <Trash2 size={18} aria-hidden />
        </button>
      </div>

      {!collapsed && (
        <div className="mt-3">
          {question.type === 'multiple' && <MultipleChoiceTable {...table} />}
          {question.type === 'single' && <SingleChoiceTable {...table} />}
          {question.type === 'text' && <TextResults {...table} />}
        </div>
      )}
    </div>
  );
}
