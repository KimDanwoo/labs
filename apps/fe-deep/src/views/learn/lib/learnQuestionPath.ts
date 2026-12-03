import { LEARN_PATH } from '@entities/custom-set';

export function learnQuestionPath(questionId: string): string {
  return `${LEARN_PATH}/${encodeURIComponent(questionId)}`;
}
