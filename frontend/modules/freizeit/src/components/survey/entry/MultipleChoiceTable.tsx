"use client";

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Mic, SkipForward, Square } from 'lucide-react';
import { isCommentChoice, type Question } from '../types';
import { danger, input, muted, primary, secondary, td, th } from '../styles';
import { useSpeech } from './useSpeech';
import { applyTranscript, type Match } from './voice';

export interface TableProps {
  question: Question;
  onChange: (results: unknown[]) => void;
  /** Set while the voice input moves on to this question. */
  autoStartVoice: boolean;
  onVoiceEnd: () => void;
}

export default function MultipleChoiceTable({ question, onChange, autoStartVoice, onVoiceEnd }: TableProps) {
  const t = useTranslations('SurveyTool.data');
  const choices = question.choice ?? [];
  const subquestions = question.subquestions ?? [];
  const results = (question.results ?? []) as unknown[][];
  const [activeRow, setActiveRow] = useState(0);
  const [matches, setMatches] = useState<Match[]>([]);
  const row = useRef(0);

  const moveTo = (next: number) => {
    row.current = next;
    setActiveRow(next);
    if (next >= subquestions.length) {
      speech.stop();
      onVoiceEnd();
    }
  };

  const speech = useSpeech((sentence) => {
    const applied = applyTranscript(question, row.current, sentence, {
      comment: t('commentKeyword'),
      end: t('voiceKeywordEnd'),
    });
    onChange(applied.results);
    setMatches(applied.matches);
    moveTo(applied.row);
  });

  const start = () => {
    row.current = 0;
    setActiveRow(0);
    setMatches([]);
    speech.start();
  };

  useEffect(() => {
    if (autoStartVoice) start();
    // Only the switch to this question starts the input.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStartVoice]);

  const setCell = (rowIndex: number, column: number, value: string) => {
    const next = subquestions.map((_, i) => [...(results[i] ?? choices.map(() => 0))]);
    next[rowIndex][column] = isCommentChoice(choices[column]) ? value.split('\n') : Number(value);
    onChange(next);
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={speech.listening ? speech.stop : start} className={speech.listening ? danger : primary}>
          {speech.listening ? <Square size={16} aria-hidden /> : <Mic size={16} aria-hidden />}
          {speech.listening ? t('recordingStop') : t('voiceStart')}
        </button>
        {speech.listening && (
          <button type="button" onClick={() => moveTo(row.current + 1)} className={secondary}>
            <SkipForward size={16} aria-hidden />
            {t('skipManual')}
          </button>
        )}
      </div>

      <div role="status" className={`mt-2 empty:hidden ${muted}`}>
        {speech.listening && subquestions[activeRow] !== undefined && <p>{t('activeRow', { row: activeRow + 1 })}</p>}
        {speech.heard && <p>{t('heard')}: {speech.heard}</p>}
        {matches.map((m, i) => (
          <p key={i}>
            {m.choice === null ? t('rowSkipped', { row: m.row + 1 }) : t('rowChoice', { row: m.row + 1, choice: m.choice })}
          </p>
        ))}
        {speech.error && <p className="text-red-700 dark:text-red-300">{speech.error}</p>}
      </div>

      <div className="mt-3 overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              <th className={`${th} text-left`}>{t('subquestionChoice')}</th>
              {choices.map((choice, i) => (
                <th key={i} className={th}>{choice}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {subquestions.map((sub, i) => (
              <tr key={i} className={speech.listening && activeRow === i ? 'bg-amber-100 dark:bg-amber-900/50' : ''}>
                <th scope="row" className={`${td} text-left font-medium`}>{sub}</th>
                {choices.map((choice, j) => {
                  const cell = results[i]?.[j];
                  const label = t('cellLabel', { row: sub, choice });
                  return (
                    <td key={j} className={td}>
                      {isCommentChoice(choice) ? (
                        <textarea
                          aria-label={label}
                          rows={3}
                          value={Array.isArray(cell) ? cell.join('\n') : ''}
                          onChange={(e) => setCell(i, j, e.target.value)}
                          className={`${input} w-full min-w-40 py-2`}
                        />
                      ) : (
                        <input
                          type="number"
                          aria-label={label}
                          value={typeof cell === 'number' ? cell : 0}
                          onChange={(e) => setCell(i, j, e.target.value)}
                          className={`${input} w-full min-w-16 text-center`}
                        />
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
