'use client';

import type { Question } from '@entities/question';
import { useEffect } from 'react';

import { clearLearnProgress, saveLearnProgress } from '@views/learn/api/learnProgressStorage';
import { toLearnProgress } from '@views/learn/lib/learnProgress';
import { PHASE, type StudyPhase, type StudySettings } from '@views/learn/model/constants/study';

interface SaveLearnProgressOptions {
  phase: StudyPhase;
  settings: StudySettings;
  questions: Question[];
  currentIndex: number;
}

export function useSaveLearnProgress({ phase, settings, questions, currentIndex }: SaveLearnProgressOptions) {
  useEffect(() => {
    if (phase === PHASE.done) clearLearnProgress();
    const isStudying = phase === PHASE.study && questions.length > 0;
    if (!isStudying) return;
    saveLearnProgress(toLearnProgress(settings, questions, currentIndex));
  }, [phase, settings, questions, currentIndex]);
}
