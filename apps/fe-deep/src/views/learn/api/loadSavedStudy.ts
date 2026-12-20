import { getQuestionsByIds } from '@entities/question';

import { restoreStudy, type LearnProgress, type RestoredStudy } from '@views/learn/lib/learnProgress';

export async function loadSavedStudy(progress: LearnProgress): Promise<RestoredStudy | null> {
  return restoreStudy(progress, await getQuestionsByIds(progress.questionIds));
}
