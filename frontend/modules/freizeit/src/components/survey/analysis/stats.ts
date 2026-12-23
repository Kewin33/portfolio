import { isCommentChoice, type Question } from '../types';

export interface Weights {
  mean: number;
  sd: number;
}

export interface Row {
  label: string;
  /** Answer options without comment columns. */
  choices: string[];
  counts: number[];
  comments: string[];
  total: number;
  numeric: boolean;
  topLabel?: string;
  mean: number | null;
  sd: number | null;
  rank: number | null;
  /** How divided the answers are, 0 to 1. */
  spread: number;
}

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

export const formatPercent = (share: number) => `${(share * 100).toFixed(1)}%`;

function entropy(counts: number[]) {
  const total = sum(counts);
  return counts.reduce((e, c) => (c > 0 ? e - (c / total) * Math.log(c / total) : e), 0);
}

/**
 * Counts and rank per subquestion. With numeric choices the first is the best mark and a 6 means
 * "no answer"; otherwise the rank rewards a clear favourite.
 */
export function analyse(question: Question, weights: Weights) {
  const all = question.choice ?? [];
  const columns = all.map((label, index) => ({ label, index })).filter((c) => !isCommentChoice(c.label));
  const choices = columns.map((c) => c.label);
  const values = choices.map((c) => parseFloat(c));
  const numeric = values.length > 0 && values.every(Number.isFinite);
  const excluded = numeric && values.includes(6) ? 6 : null;
  const used = values.filter((v) => v !== excluded);
  const min = Math.min(...used);
  const max = Math.max(...used);

  const total = weights.mean + weights.sd || 1;
  const wMean = weights.mean / total;
  const wSd = weights.sd / total;

  const rows: Row[] = (question.subquestions ?? []).map((label, i) => {
    const raw = (question.results?.[i] ?? []) as unknown[];
    const counts = columns.map((c) => Number(raw[c.index]) || 0);
    const comments = all.flatMap((c, index) => {
      const cell = raw[index];
      return isCommentChoice(c) && Array.isArray(cell) ? cell.map(String).filter((s) => s.trim()) : [];
    });
    const base = { label, choices, counts, comments, total: sum(counts), numeric, mean: null, sd: null, rank: null, spread: 0 };

    if (numeric) {
      const included = counts.filter((_, j) => values[j] !== excluded);
      const n = sum(included);
      if (n === 0) return base;
      const mean = sum(used.map((v, j) => v * included[j])) / n;
      const sd = Math.sqrt(sum(used.map((v, j) => included[j] * (v - mean) ** 2)) / n);
      const meanScore = 1 - (min === max ? 0 : (mean - min) / (max - min));
      const spread = Math.min(1, sd / (max - min || 1));
      return { ...base, mean, sd, spread, rank: +(wMean * meanScore + wSd * spread).toFixed(6) };
    }

    const top = counts.reduce((best, c, j) => (c > counts[best] ? j : best), 0);
    const spread = entropy(counts) / Math.log(Math.max(2, choices.length));
    const share = base.total > 0 ? (counts[top] ?? 0) / base.total : 0;
    return { ...base, topLabel: choices[top], spread, rank: +(wMean * share + wSd * spread).toFixed(6) };
  });

  const ranked = rows.filter((r) => r.rank !== null);
  const pick = (better: (a: Row, b: Row) => boolean) =>
    ranked.length ? ranked.reduce((a, b) => (better(b, a) ? b : a)) : null;

  return {
    numeric,
    excluded,
    rows: [...rows].sort((a, b) => (b.rank ?? 0) - (a.rank ?? 0)),
    best: pick((a, b) => a.rank! > b.rank!),
    worst: pick((a, b) => a.rank! < b.rank!),
    polar: pick((a, b) => a.spread > b.spread),
  };
}

/** Text answers, joined regardless of case and sorted by frequency. */
export function countAnswers(results: unknown[]): [string, number][] {
  const counts = new Map<string, number>();
  for (const result of results) {
    const text = typeof result === 'string' ? result.trim().toLowerCase() : '';
    if (text) counts.set(text, (counts.get(text) ?? 0) + 1);
  }
  return [...counts].sort((a, b) => b[1] - a[1]);
}
