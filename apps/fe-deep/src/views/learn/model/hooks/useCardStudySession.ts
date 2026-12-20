'use client';

import type { KnownState } from '@entities/progress';
import type { FollowUp, Question } from '@entities/question';
import { initialStageAt } from '@views/learn/lib/cardPosition';
import { getStepContent, type StepContent } from '@views/learn/lib/stepContent';
import { LEARN_STAGE, type LearnStage } from '@views/learn/model/constants/study';
import { useAdvanceKeys } from '@views/learn/model/hooks/useAdvanceKeys';
import { useCardPosition } from '@views/learn/model/hooks/useCardPosition';
import { useKnownCheck } from '@views/learn/model/hooks/useKnownCheck';
import { useSaveOnLeave } from '@views/learn/model/hooks/useSaveOnLeave';
import { useCallback, useRef, useState } from 'react';

interface UseCardStudySessionOptions {
  questions: Question[];
  currentIndex: number;
  isReady: boolean;
  isSolo: boolean;
  startsUnchecked: boolean;
  learnQuestionIds: ReadonlySet<string>;
  onAdvance: (questionId: string) => void;
  onJump: (questionId: string) => void;
  onComplete: () => void;
}

export interface CardStudySession {
  questions: Question[];
  currentIndex: number;
  totalCount: number;
  currentQuestion: Question | undefined;
  currentFollowUp: FollowUp | undefined;
  content: StepContent;
  stepIndex: number;
  stepCount: number;
  isReady: boolean;
  isSolo: boolean;
  isLastStep: boolean;
  isFirstQuestion: boolean;
  isFlipped: boolean;
  recallInput: string;
  setRecallInput: (v: string) => void;
  progressPercent: number;
  storedKnownState: KnownState;
  cardKnownState: KnownState;
  isKnownChecked: boolean;
  toggleKnown: () => void;
  learnStage: LearnStage;
  isLearning: boolean;
  isHavrutaStage: boolean;
  goToLearnStage: (stage: LearnStage) => void;
  revealAnswer: () => void;
  handleFlip: () => void;
  handleNext: () => void;
  handlePrev: () => void;
  handleJump: (index: number) => void;
  handleSkip: () => void;
  handleRetry: () => void;
}

export function useCardStudySession({
  questions,
  currentIndex,
  isReady,
  isSolo,
  startsUnchecked,
  learnQuestionIds,
  onAdvance,
  onJump,
  onComplete,
}: UseCardStudySessionOptions): CardStudySession {
  const [recallInput, setRecallInput] = useState('');
  const hasLeftRef = useRef(false);

  const currentQuestion = questions[currentIndex];
  const { resetKnown, saveCheck, saveTouchedCheck, ...knownView } = useKnownCheck({
    questionId: currentQuestion?.id,
    isReady,
    startsUnchecked,
  });
  useSaveOnLeave(saveTouchedCheck, hasLeftRef);
  const followUps = currentQuestion?.follow_ups ?? [];
  const stepCount = 1 + followUps.length;
  const hasLearn = learnQuestionIds.has(currentQuestion?.id ?? '');
  const { position, moveTo, replaceWith } = useCardPosition({ stepCount, hasLearn });
  const { stepIndex, stage: learnStage, isFlipped } = position;
  const currentFollowUp = stepIndex > 0 ? followUps[stepIndex - 1] : undefined;
  const progressPercent = questions.length > 0 ? (currentIndex / questions.length) * 100 : 0;
  const isLearning = learnStage !== LEARN_STAGE.recall;
  const isHavrutaStage = learnStage === LEARN_STAGE.havruta;

  const leave = useCallback((saveBeforeLeaving: () => void, move: () => void) => {
    if (hasLeftRef.current) return;
    hasLeftRef.current = true;
    saveBeforeLeaving();
    move();
  }, []);

  const advance = useCallback(() => {
    const next = questions[currentIndex + 1];
    if (next) onAdvance(next.id);
    else onComplete();
  }, [questions, currentIndex, onAdvance, onComplete]);

  const handleNext = useCallback(() => {
    if (!currentQuestion) return;

    const nextStepIndex = stepIndex + 1;
    if (nextStepIndex < stepCount) {
      moveTo({ stepIndex: nextStepIndex, stage: initialStageAt(nextStepIndex, hasLearn), isFlipped: false });
      setRecallInput('');
      return;
    }

    leave(saveCheck, advance);
  }, [currentQuestion, stepIndex, stepCount, hasLearn, moveTo, leave, saveCheck, advance]);

  const handleSkip = useCallback(() => {
    if (!currentQuestion) return;
    leave(saveTouchedCheck, advance);
  }, [currentQuestion, leave, saveTouchedCheck, advance]);

  const handleJump = useCallback(
    (index: number) => {
      const target = questions[index];
      const isSameCard = index === currentIndex;
      if (!target) return;
      if (isSameCard) return;
      leave(saveTouchedCheck, () => onJump(target.id));
    },
    [questions, currentIndex, leave, saveTouchedCheck, onJump],
  );

  const handlePrev = useCallback(() => handleJump(currentIndex - 1), [handleJump, currentIndex]);

  const goToLearnStage = useCallback(
    (stage: LearnStage) => moveTo({ stepIndex, stage, isFlipped: false }),
    [moveTo, stepIndex],
  );

  const revealAnswer = useCallback(
    () => moveTo({ stepIndex, stage: LEARN_STAGE.recall, isFlipped: true }),
    [moveTo, stepIndex],
  );

  const handleFlip = useCallback(() => {
    if (position.isFlipped) return;
    moveTo({ ...position, isFlipped: true });
  }, [moveTo, position]);

  const handleRetry = useCallback(() => {
    replaceWith({ ...position, isFlipped: false });
    setRecallInput('');
    resetKnown();
  }, [replaceWith, position, resetKnown]);

  useAdvanceKeys({ isActive: isReady && !isLearning, isFlipped, onFlip: handleFlip, onNext: handleNext });

  return {
    questions,
    currentIndex,
    totalCount: questions.length,
    currentQuestion,
    currentFollowUp,
    content: getStepContent(currentQuestion, currentFollowUp),
    stepIndex,
    stepCount,
    isReady,
    isSolo,
    isLastStep: stepIndex + 1 >= stepCount,
    isFirstQuestion: currentIndex === 0,
    isFlipped,
    recallInput,
    setRecallInput,
    progressPercent,
    ...knownView,
    learnStage,
    isLearning,
    isHavrutaStage,
    goToLearnStage,
    revealAnswer,
    handleFlip,
    handleNext,
    handlePrev,
    handleJump,
    handleSkip,
    handleRetry,
  };
}
