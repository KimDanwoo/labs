'use client';

import { useEffect } from 'react';

import { saveLearnProgress } from '@views/learn/api/learnProgressStorage';
import { toLearnProgress } from '@views/learn/lib/learnProgress';
import type { StudyQueue } from '@views/learn/model/hooks/useStudyQueue';

export function useSaveLearnProgress({ settings, questions, currentIndex }: StudyQueue) {
  useEffect(() => {
    if (!settings) return;
    saveLearnProgress(toLearnProgress(settings, questions, currentIndex));
  }, [settings, questions, currentIndex]);
}
