"use client";

import { useEffect, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { DragDropContext, Draggable, Droppable, type DropResult } from '@hello-pangea/dnd';
import { Check, GripVertical, Mic, Plus, Square, Trash2 } from 'lucide-react';
import { danger, iconButton, input, muted, primary, secondary } from '../styles';
import type { TableProps } from './MultipleChoiceTable';
import { useSpeech } from './useSpeech';

export default function TextResults({ question, onChange, autoStartVoice, onVoiceEnd }: TableProps) {
  const t = useTranslations('SurveyTool.data');
  const results = (question.results ?? []) as string[];
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  /** The answer that the voice input is writing into. */
  const target = useRef(0);
  const focusLast = useRef(false);

  useEffect(() => {
    if (!focusLast.current) return;
    focusLast.current = false;
    inputs.current[results.length - 1]?.focus();
  }, [results.length]);

  const finish = () => {
    speech.stop();
    onVoiceEnd();
  };

  // "done" moves to the next question, "end" closes the current answer.
  const speech = useSpeech((sentence) => {
    const word = (key: string) => new RegExp(`(?<![\\p{L}])${key}(?![\\p{L}])`, 'iu');
    if (word(t('voiceKeywordDone')).test(sentence)) return finish();
    const end = word(t('voiceKeywordEnd'));
    const next = [...results];
    next[target.current] = `${next[target.current] ?? ''} ${sentence.replace(end, '')}`.trim();
    if (end.test(sentence)) {
      next.push('');
      target.current = next.length - 1;
    }
    onChange(next);
  });

  const start = () => {
    target.current = Math.max(0, results.length - 1);
    speech.start();
  };

  useEffect(() => {
    if (autoStartVoice) start();
    // Only the switch to this question starts the input.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStartVoice]);

  const move = ({ source, destination }: DropResult) => {
    if (!destination) return;
    const items = [...results];
    const [moved] = items.splice(source.index, 1);
    items.splice(destination.index, 0, moved);
    onChange(items);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={speech.listening ? speech.stop : start} className={speech.listening ? danger : primary}>
          {speech.listening ? <Square size={16} aria-hidden /> : <Mic size={16} aria-hidden />}
          {speech.listening ? t('recordingStop') : t('voiceStart')}
        </button>
        {speech.listening && (
          <button type="button" onClick={finish} className={secondary}>
            <Check size={16} aria-hidden />
            {t('voiceDone')}
          </button>
        )}
      </div>

      <div role="status" className={`empty:hidden ${muted}`}>
        {speech.heard && <p>{t('heard')}: {speech.heard}</p>}
        {speech.error && <p className="text-red-700 dark:text-red-300">{speech.error}</p>}
      </div>

      <DragDropContext onDragEnd={move}>
        <Droppable droppableId="answers">
          {(provided) => (
            <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-2">
              {results.map((text, i) => (
                <Draggable key={i} draggableId={`answer-${i}`} index={i}>
                  {(drag) => (
                    <div ref={drag.innerRef} {...drag.draggableProps} className="flex items-center gap-1">
                      <div {...drag.dragHandleProps} aria-label={t('moveAnswer', { n: i + 1 })} className={`${iconButton} cursor-grab`}>
                        <GripVertical size={18} aria-hidden />
                      </div>
                      <input
                        ref={(el) => {
                          inputs.current[i] = el;
                        }}
                        type="text"
                        aria-label={t('answer', { n: i + 1 })}
                        value={text}
                        onChange={(e) => onChange(results.map((v, j) => (j === i ? e.target.value : v)))}
                        className={`${input} min-w-0 flex-1`}
                      />
                      <button
                        type="button"
                        aria-label={t('deleteAnswer', { n: i + 1 })}
                        onClick={() => onChange(results.filter((_, j) => j !== i))}
                        className={iconButton}
                      >
                        <Trash2 size={18} aria-hidden />
                      </button>
                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>

      <button
        type="button"
        onClick={() => {
          focusLast.current = true;
          onChange([...results, '']);
        }}
        className={secondary}
      >
        <Plus size={16} aria-hidden />
        {t('newAnswer')}
      </button>
    </div>
  );
}
