'use client';

import { getQuestionRecord, type KnownState } from '@entities/progress';
import type { FollowUp, Question } from '@entities/question';
import { getStepContent, type StepContent } from '@views/learn/lib/stepContent';
import { PHASE, type LearnStage, type StudyPhase } from '@views/learn/model/constants/study';
import { useAdvanceKeys } from '@views/learn/model/hooks/useAdvanceKeys';
import { useKnownCheck } from '@views/learn/model/hooks/useKnownCheck';
import { useLearnStage } from '@views/learn/model/hooks/useLearnStage';
import { useCallback, useRef, useState } from 'react';

interface UseCardStudySessionOptions {
  questions: Question[];
  phase: StudyPhase;
  learnQuestionIds: ReadonlySet<string>;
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
  handleFlip: () => void;
  handleNext: () => void;
  handlePrev: () => void;
  handleJump: (index: number) => void;
  handleSkip: () => void;
  handleRetry: () => void;
  resetStudy: (startIndex: number, isKnown: boolean) => void;
}

export function useCardStudySession({
  questions,
  phase,
  learnQuestionIds,
  onComplete,
}: UseCardStudySessionOptions): CardStudySession {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [recallInput, setRecallInput] = useState('');
  const isAdvancingRef = useRef(false);

  const currentQuestion = questions[currentIndex];
  const isStudying = phase === PHASE.study;
  const { resetKnown, saveCheck, saveTouchedCheck, ...knownView } = useKnownCheck(currentQuestion?.id, isStudying);
  const followUps = currentQuestion?.follow_ups ?? [];
  const stepCount = 1 + followUps.length;
  const currentFollowUp = stepIndex > 0 ? followUps[stepIndex - 1] : undefined;
  const progressPercent = questions.length > 0 ? (currentIndex / questions.length) * 100 : 0;
  const hasLearn = stepIndex === 0 && learnQuestionIds.has(currentQuestion?.id ?? '');
  const { learnStage, isLearning, isHavrutaStage, goToLearnStage } = useLearnStage(
    `${currentIndex}-${stepIndex}`,
    hasLearn,
  );

  const goToQuestion = useCallback(
    (index: number, isKnown: boolean) => {
      setCurrentIndex(index);
      setStepIndex(0);
      setIsFlipped(false);
      setRecallInput('');
      resetKnown(isKnown);
    },
    [resetKnown],
  );

  const resetStudy = useCallback(
    (startIndex: number, isKnown: boolean) => {
      goToQuestion(startIndex, isKnown);
      isAdvancingRef.current = false;
    },
    [goToQuestion],
  );

  const advance = useCallback(() => {
    if (currentIndex + 1 < questions.length) {
      goToQuestion(currentIndex + 1, false);
      requestAnimationFrame(() => {
        isAdvancingRef.current = false;
      });
    } else {
      isAdvancingRef.current = false;
      onComplete();
    }
  }, [currentIndex, questions.length, onComplete, goToQuestion]);

  const handleNext = useCallback(() => {
    if (!currentQuestion) return;
    if (isAdvancingRef.current) return;

    if (stepIndex + 1 < stepCount) {
      setStepIndex((i) => i + 1);
      setIsFlipped(false);
      setRecallInput('');
      return;
    }

    saveCheck();
    isAdvancingRef.current = true;
    advance();
  }, [currentQuestion, stepIndex, stepCount, saveCheck, advance]);

  const handleSkip = useCallback(() => {
    if (!currentQuestion) return;
    if (isAdvancingRef.current) return;
    saveTouchedCheck();
    isAdvancingRef.current = true;
    advance();
  }, [currentQuestion, saveTouchedCheck, advance]);

  const handleJump = useCallback(
    (index: number) => {
      const target = questions[index];
      const isSameCard = index === currentIndex;
      if (!target) return;
      if (isSameCard) return;
      if (isAdvancingRef.current) return;
      saveTouchedCheck();
      goToQuestion(index, getQuestionRecord(target.id)?.is_known ?? false);
    },
    [questions, currentIndex, saveTouchedCheck, goToQuestion],
  );

  const handlePrev = useCallback(() => handleJump(currentIndex - 1), [handleJump, currentIndex]);

  const handleFlip = useCallback(() => setIsFlipped(true), []);

  const handleRetry = useCallback(() => {
    setIsFlipped(false);
    setRecallInput('');
    resetKnown(false);
  }, [resetKnown]);

  useAdvanceKeys({ isActive: isStudying && !isLearning, isFlipped, onFlip: handleFlip, onNext: handleNext });

  return {
    questions,
    currentIndex,
    totalCount: questions.length,
    currentQuestion,
    currentFollowUp,
    content: getStepContent(currentQuestion, currentFollowUp),
    stepIndex,
    stepCount,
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
    handleFlip,
    handleNext,
    handlePrev,
    handleJump,
    handleSkip,
    handleRetry,
    resetStudy,
  };
}
