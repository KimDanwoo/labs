import type { AskAiMode } from '@features/ask-ai';

import { LEARN_STAGE, type LearnStage } from '@views/learn/model/constants/study';

const ANSWER_HIDDEN_STAGES: readonly LearnStage[] = [LEARN_STAGE.guess, LEARN_STAGE.recall];

export function askAiMode(stage: LearnStage, isFlipped: boolean): AskAiMode {
  const isAnswerHidden = !isFlipped && ANSWER_HIDDEN_STAGES.includes(stage);
  return isAnswerHidden ? 'hint' : 'explain';
}
