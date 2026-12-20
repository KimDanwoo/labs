'use client';

import { useEffect, useState } from 'react';

import type { Question } from '@entities/question';

import { readLearnProgress } from '@views/learn/api/learnProgressStorage';
import { hasSavedQuestion, QUEUE_STATUS, queueIndexOf, type QueueStatus } from '@views/learn/lib/studyQueue';
import type { StudySettings } from '@views/learn/model/constants/study';
import { useLearnFlowContext } from '@views/learn/model/hooks/useLearnFlowContext';

export interface StudyQueue {
  status: QueueStatus;
  questions: Question[];
  currentIndex: number;
  settings: StudySettings | null;
}

export function useStudyQueue(question: Question): StudyQueue {
  const { study, restoreStudy } = useLearnFlowContext();
  const [soloQuestionId, setSoloQuestionId] = useState<string | null>(null);
  const sessionIndex = queueIndexOf(study?.questions, question.id);
  const activeStudy = sessionIndex >= 0 ? study : null;
  const isInSession = activeStudy !== null;

  useEffect(() => {
    if (isInSession) return undefined;
    let isActive = true;
    const progress = readLearnProgress();
    const restoring = hasSavedQuestion(progress, question.id)
      ? restoreStudy(progress, question.id)
      : Promise.resolve(false);
    restoring.then((isRestored) => {
      const isSolo = isActive && !isRestored;
      if (isSolo) setSoloQuestionId(question.id);
    });
    return () => {
      isActive = false;
    };
  }, [isInSession, question.id, restoreStudy]);

  if (activeStudy) {
    return {
      status: QUEUE_STATUS.session,
      questions: activeStudy.questions,
      currentIndex: sessionIndex,
      settings: activeStudy.settings,
    };
  }
  const status = soloQuestionId === question.id ? QUEUE_STATUS.solo : QUEUE_STATUS.pending;
  return { status, questions: [question], currentIndex: 0, settings: null };
}
