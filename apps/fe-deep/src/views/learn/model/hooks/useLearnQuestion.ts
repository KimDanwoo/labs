'use client';

import { useRouter } from 'next/navigation';
import { useCallback } from 'react';

import type { Question } from '@entities/question';
import { useLearnQuestionIds } from '@features/learn-content';

import { clearLearnProgress } from '@views/learn/api/learnProgressStorage';
import { learnQuestionPath } from '@views/learn/lib/learnQuestionPath';
import { QUEUE_STATUS } from '@views/learn/lib/studyQueue';
import { useCardStudySession, type CardStudySession } from '@views/learn/model/hooks/useCardStudySession';
import { useLearnFlowContext } from '@views/learn/model/hooks/useLearnFlowContext';
import { usePrefetchQuestion } from '@views/learn/model/hooks/usePrefetchQuestion';
import { useSaveLearnProgress } from '@views/learn/model/hooks/useSaveLearnProgress';
import { useStudyQueue } from '@views/learn/model/hooks/useStudyQueue';

export function useLearnQuestion(question: Question): CardStudySession {
  const router = useRouter();
  const flow = useLearnFlowContext();
  const queue = useStudyQueue(question);
  const learnQuestionIds = useLearnQuestionIds();
  const { questions, status } = queue;
  const isSession = status === QUEUE_STATUS.session;
  const isReady = status !== QUEUE_STATUS.pending && learnQuestionIds.isLoaded;
  const { advanceTo, finishStudy } = flow;

  useSaveLearnProgress(queue);
  usePrefetchQuestion(questions[queue.currentIndex + 1]?.id);

  const handleJump = useCallback((questionId: string) => router.push(learnQuestionPath(questionId)), [router]);

  const handleComplete = useCallback(() => {
    if (isSession) clearLearnProgress();
    finishStudy(questions.length);
  }, [isSession, finishStudy, questions.length]);

  if (flow.loadError) throw flow.loadError;

  return useCardStudySession({
    questions,
    currentIndex: queue.currentIndex,
    isReady,
    isSolo: status === QUEUE_STATUS.solo,
    startsUnchecked: flow.advancedQuestionId === question.id,
    learnQuestionIds: learnQuestionIds.ids,
    onAdvance: advanceTo,
    onJump: handleJump,
    onComplete: handleComplete,
  });
}
