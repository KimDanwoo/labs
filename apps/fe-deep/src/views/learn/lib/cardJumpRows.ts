import { getKnownState, type KnownState, type QuestionRecord } from '@entities/progress';
import type { Question } from '@entities/question';

export interface CardJumpRow {
  id: string;
  index: number;
  prompt: string;
  state: KnownState;
  isCurrent: boolean;
}

interface CurrentCard {
  index: number;
  state: KnownState;
}

export function cardJumpRows(
  questions: readonly Question[],
  records: Readonly<Record<string, QuestionRecord>>,
  current: CurrentCard,
  now: Date = new Date(),
): CardJumpRow[] {
  return questions.map((question, index) => {
    const isCurrent = index === current.index;
    return {
      id: question.id,
      index,
      prompt: question.question,
      state: isCurrent ? current.state : getKnownState(records[question.id], now),
      isCurrent,
    };
  });
}
