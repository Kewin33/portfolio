import { isCommentChoice, type Question } from '../types';

export interface Match {
  row: number;
  /** The spoken choice, or null for a skipped row. */
  choice: string | null;
}

export interface Keywords {
  comment: string;
  end: string;
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Applies one spoken sentence to a multiple choice table, starting at `row`:
 * "skip 2", "comment ... end", and choice names that fill one row each.
 */
export function applyTranscript(question: Question, row: number, transcript: string, keywords: Keywords) {
  const choices = question.choice ?? [];
  const rowCount = question.subquestions?.length ?? 0;
  const results = Array.from({ length: rowCount }, (_, i) => [...((question.results?.[i] ?? []) as unknown[])]);
  const matches: Match[] = [];
  let next = row;
  let rest = transcript.toLowerCase();

  const skip = rest.match(/skip(?:\s+(\d+))?/);
  if (skip) {
    matches.push({ row: next, choice: null });
    next += skip[1] ? parseInt(skip[1], 10) : 1;
    // Same length, because later positions refer to the whole transcript.
    rest = rest.replace(skip[0], ' '.repeat(skip[0].length));
  }

  const commentColumn = choices.findIndex(isCommentChoice);
  if (commentColumn !== -1) {
    const pattern = new RegExp(
      `${escape(keywords.comment.toLowerCase())}(.*?)(?:(?<![\\p{L}])${escape(keywords.end.toLowerCase())}(?![\\p{L}])|$)`,
      'u',
    );
    const found = pattern.exec(rest);
    if (found) {
      // Keep the speaker's capital letters.
      const start = found.index + keywords.comment.length;
      const text = transcript.slice(start, start + found[1].length).trim();
      if (text && next < rowCount) {
        const existing = results[next][commentColumn];
        results[next][commentColumn] = [...(Array.isArray(existing) ? existing : []), text];
        matches.push({ row: next, choice: choices[commentColumn] });
      }
      // Words inside a comment are not answers.
      rest = rest.replace(found[0], ' ');
    }
  }

  // Longest first, so that "sehr gut" is not also counted as "gut".
  let remaining = rest.replace(/\s+/g, '');
  const found: { column: number; at: number }[] = [];
  choices
    .map((label, column) => ({ name: label.toLowerCase().replace(/\s+/g, ''), column }))
    .filter((c) => c.name && !isCommentChoice(choices[c.column]))
    .sort((a, b) => b.name.length - a.name.length)
    .forEach(({ name, column }) => {
      for (let at = remaining.indexOf(name); at !== -1; at = remaining.indexOf(name, at + name.length)) {
        found.push({ column, at });
        remaining = remaining.slice(0, at) + ' '.repeat(name.length) + remaining.slice(at + name.length);
      }
    });

  for (const { column } of found.sort((a, b) => a.at - b.at)) {
    if (next >= rowCount) break;
    results[next][column] = (Number(results[next][column]) || 0) + 1;
    matches.push({ row: next, choice: choices[column] });
    next += 1;
  }

  return { results, row: next, matches };
}
