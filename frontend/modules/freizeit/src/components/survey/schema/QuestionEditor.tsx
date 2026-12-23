"use client";

import { useTranslations } from 'next-intl';
import { Choice } from '@/components/ui/Choice';
import type { Question, QuestionType } from '../types';
import { card, input } from '../styles';
import EditableList from './EditableList';
import { removeChoice, removeSubquestion } from './results';

export default function QuestionEditor({ question, onChange }: { question: Question; onChange: (question: Question) => void }) {
  const t = useTranslations('SurveyTool.schema');
  const type = question.type || 'multiple';

  return (
    <div className={card}>
      <div className="flex flex-wrap gap-3">
        <input
          type="text"
          value={question.question || ''}
          aria-label={t('questionPlaceholder')}
          placeholder={t('questionPlaceholder')}
          onChange={(e) => onChange({ ...question, question: e.target.value })}
          className={`${input} min-w-0 flex-1 basis-60`}
        />
        <Choice<QuestionType>
          label={t('type')}
          value={type}
          onChange={(next) => onChange({ ...question, type: next })}
          options={(['multiple', 'single', 'text'] as const).map((value) => ({ value, label: t(value) }))}
        />
      </div>

      {type !== 'text' && (
        <EditableList
          title={t('choices')}
          items={question.choice ?? []}
          addLabel={t('addChoice')}
          itemLabel={(n) => t('choiceN', { n })}
          removeLabel={(n) => t('removeChoice', { n })}
          onChange={(choice) => onChange({ ...question, choice })}
          onRemove={(i) => onChange(removeChoice(question, i))}
        />
      )}
      {type === 'multiple' && (
        <EditableList
          title={t('subquestions')}
          items={question.subquestions ?? []}
          addLabel={t('addSub')}
          itemLabel={(n) => t('subN', { n })}
          removeLabel={(n) => t('removeSubquestion', { n })}
          onChange={(subquestions) => onChange({ ...question, subquestions })}
          onRemove={(i) => onChange(removeSubquestion(question, i))}
        />
      )}
    </div>
  );
}
