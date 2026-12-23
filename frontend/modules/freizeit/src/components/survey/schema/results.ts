import type { Question } from '../types';

const isEmpty = (value: unknown): boolean => (Array.isArray(value) ? value.every(isEmpty) : !value);
const SHAPES = { multiple: Array.isArray, single: (r: unknown) => typeof r === 'number' };

/**
 * Gives the stored counts the shape of the current question. Answers collected for
 * another type of question stay untouched, so changing the type back brings them back.
 */
export function fitResults(question: Question): Question {
  const choices = question.choice ?? [];
  const results = question.results ?? [];
  const fits = SHAPES[question.type as keyof typeof SHAPES] ?? ((r: unknown) => typeof r === 'string');
  if (results.some((r) => !isEmpty(r) && !fits(r))) return question;
  if (question.type === 'multiple') {
    return {
      ...question,
      results: (question.subquestions ?? []).map((_, i) => {
        const row = Array.isArray(results[i]) ? (results[i] as unknown[]) : [];
        return Array.from({ length: Math.max(choices.length, row.length) }, (_, j) => row[j] ?? 0);
      }),
    };
  }
  if (question.type === 'single') {
    return { ...question, results: choices.map((_, i) => (typeof results[i] === 'number' ? results[i] : 0)) };
  }
  return { ...question, results: results.filter((r) => typeof r === 'string') };
}

/** Removes an answer option together with its counts. */
export function removeChoice(question: Question, index: number): Question {
  const drop = (list: unknown[]) => list.filter((_, i) => i !== index);
  const results = question.results ?? [];
  return {
    ...question,
    choice: (question.choice ?? []).filter((_, i) => i !== index),
    results:
      question.type === 'multiple'
        ? results.map((row) => (Array.isArray(row) ? drop(row) : row))
        : question.type === 'single'
          ? drop(results)
          : results,
  };
}

/** Removes a subquestion together with its row. */
export function removeSubquestion(question: Question, index: number): Question {
  return {
    ...question,
    subquestions: (question.subquestions ?? []).filter((_, i) => i !== index),
    results: question.type === 'multiple' ? (question.results ?? []).filter((_, i) => i !== index) : question.results,
  };
}
