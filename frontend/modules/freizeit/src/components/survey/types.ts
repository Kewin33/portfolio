export type QuestionType = 'multiple' | 'single' | 'text';

/** A count, or the collected comments of a comment column. */
export type Cell = number | string[];

export interface Question {
  question: string;
  type: QuestionType;
  choice?: string[];
  subquestions?: string[];
  /** multiple: one row of cells per subquestion, single: one count per choice, text: the answers. */
  results?: unknown[];
}

const COMMENT_CHOICES = ['kommentar', 'comment'];

export const isCommentChoice = (choice: string) => COMMENT_CHOICES.includes(choice.trim().toLowerCase());
