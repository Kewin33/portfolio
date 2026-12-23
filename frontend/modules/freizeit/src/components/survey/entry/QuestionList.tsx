"use client";

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { DragDropContext, Draggable, Droppable, type DropResult } from '@hello-pangea/dnd';
import type { Question } from '../types';
import EntryQuestion from './EntryQuestion';

/** A stable id keeps a question's state with it when it moves. */
export interface Entry {
  id: number;
  question: Question;
}

export default function QuestionList({ entries, onChange }: {
  entries: Entry[];
  onChange: (update: (entries: Entry[]) => Entry[]) => void;
}) {
  const t = useTranslations('SurveyTool.data');
  const [voiceId, setVoiceId] = useState<number | null>(null);

  const move = ({ source, destination }: DropResult) => {
    if (!destination) return;
    onChange((current) => {
      const next = [...current];
      const [moved] = next.splice(source.index, 1);
      next.splice(destination.index, 0, moved);
      return next;
    });
  };

  return (
    <DragDropContext onDragEnd={move}>
      <Droppable droppableId="questions">
        {(provided) => (
          <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-4">
            {entries.map(({ id, question }, i) => (
              <Draggable key={id} draggableId={`question-${id}`} index={i}>
                {(drag) => (
                  <EntryQuestion
                    question={question}
                    number={i + 1}
                    drag={drag}
                    voiceActive={voiceId === id}
                    onChange={(next) => onChange((current) => current.map((e) => (e.id === id ? { id, question: next } : e)))}
                    onDelete={() => {
                      if (window.confirm(t('confirmDeleteQuestion', { question: question.question }))) {
                        onChange((current) => current.filter((e) => e.id !== id));
                      }
                    }}
                    onVoiceEnd={() => setVoiceId(entries[i + 1]?.id ?? null)}
                  />
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </DragDropContext>
  );
}
