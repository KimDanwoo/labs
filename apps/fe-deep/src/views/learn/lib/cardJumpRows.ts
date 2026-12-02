import { getKnownState, type KnownState, type QuestionRecord } from '@entities/progress';
import type { Question } from '@entities/question';

export interface CardJumpRow {
  id: string;
  index: number;
  prompt: string;
  state: KnownState;
  isCurrent: boolean;
}

export function cardJumpRows(
  questions: readonly Question[],
  records: Readonly<Record<string, QuestionRecord>>,
  currentIndex: number,
  now: Date = new Date(),
): CardJumpRow[] {
  return questions.map((question, index) => ({
    id: question.id,
    index,
    prompt: question.question,
    state: getKnownState(records[question.id], now),
    isCurrent: index === currentIndex,
  }));
}
