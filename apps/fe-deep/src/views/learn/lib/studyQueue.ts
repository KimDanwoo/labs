import type { Question } from '@entities/question';

import type { LearnProgress } from '@views/learn/lib/learnProgress';

export const QUEUE_STATUS = { pending: 'pending', session: 'session', solo: 'solo' } as const;
export type QueueStatus = keyof typeof QUEUE_STATUS;

export function queueIndexOf(questions: readonly Question[] | undefined, questionId: string): number {
  return questions?.findIndex((question) => question.id === questionId) ?? -1;
}

export function hasSavedQuestion(progress: LearnProgress | null, questionId: string): progress is LearnProgress {
  return progress?.questionIds.includes(questionId) ?? false;
}
