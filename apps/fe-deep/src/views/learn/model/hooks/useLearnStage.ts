import { useCallback, useState } from 'react';

import { LEARN_STAGE, type LearnStage } from '@views/learn/model/constants/study';

interface StageEntry {
  questionKey: string;
  stage: LearnStage;
}

export function useLearnStage(questionKey: string, hasLearn: boolean) {
  const [entry, setEntry] = useState<StageEntry | null>(null);
  const initialStage = hasLearn ? LEARN_STAGE.guess : LEARN_STAGE.recall;
  const learnStage = entry?.questionKey === questionKey ? entry.stage : initialStage;

  const goToLearnStage = useCallback((stage: LearnStage) => setEntry({ questionKey, stage }), [questionKey]);

  return {
    learnStage,
    isLearning: learnStage !== LEARN_STAGE.recall,
    isHavrutaStage: learnStage === LEARN_STAGE.havruta,
    goToLearnStage,
  };
}
