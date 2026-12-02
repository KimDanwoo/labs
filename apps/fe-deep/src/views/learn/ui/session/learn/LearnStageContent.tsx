import type { LearnContent } from '@entities/question';

import { LEARN_STAGE, type LearnStage } from '@views/learn/model/constants/study';
import { LearnCheckStage } from '@views/learn/ui/session/learn/LearnCheckStage';
import { LearnGuessStage } from '@views/learn/ui/session/learn/LearnGuessStage';
import { LearnHavrutaStage } from '@views/learn/ui/session/learn/LearnHavrutaStage';
import { LearnStudyStage } from '@views/learn/ui/session/learn/LearnStudyStage';

interface LearnStageContentProps {
  stage: LearnStage;
  content: LearnContent;
}

export function LearnStageContent({ stage, content }: LearnStageContentProps) {
  if (stage === LEARN_STAGE.guess) return <LearnGuessStage content={content} />;
  if (stage === LEARN_STAGE.havruta) return <LearnHavrutaStage />;
  if (stage === LEARN_STAGE.study) return <LearnStudyStage content={content} />;
  if (stage === LEARN_STAGE.check) return <LearnCheckStage content={content} />;
  return null;
}
