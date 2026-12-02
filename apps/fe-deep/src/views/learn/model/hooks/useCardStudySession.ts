'use client';

import { getQuestionRecord, recordReview } from '@entities/progress';
import type { FollowUp, Question } from '@entities/question';
import { getStepContent, type StepContent } from '@views/learn/lib/stepContent';
import { PHASE, type LearnStage, type StudyPhase } from '@views/learn/model/constants/study';
import { useAdvanceKeys } from '@views/learn/model/hooks/useAdvanceKeys';
import { useCardRecord } from '@views/learn/model/hooks/useCardRecord';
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
  isNewCard: boolean;
  isRecheckCard: boolean;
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
  resetStudy: () => void;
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
  const [isKnownChecked, setIsKnownChecked] = useState(false);
  const isAdvancingRef = useRef(false);

  const currentQuestion = questions[currentIndex];
  const followUps = currentQuestion?.follow_ups ?? [];
  const stepCount = 1 + followUps.length;
  const currentFollowUp = stepIndex > 0 ? followUps[stepIndex - 1] : undefined;
  const progressPercent = questions.length > 0 ? (currentIndex / questions.length) * 100 : 0;
  const hasLearn = stepIndex === 0 && learnQuestionIds.has(currentQuestion?.id ?? '');
  const { learnStage, isLearning, isHavrutaStage, goToLearnStage } = useLearnStage(
    `${currentIndex}-${stepIndex}`,
    hasLearn,
  );

  const goToQuestion = useCallback((index: number, isKnown: boolean) => {
    setCurrentIndex(index);
    setStepIndex(0);
    setIsFlipped(false);
    setRecallInput('');
    setIsKnownChecked(isKnown);
  }, []);

  const resetStudy = useCallback(() => {
    goToQuestion(0, false);
    isAdvancingRef.current = false;
  }, [goToQuestion]);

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

    recordReview(currentQuestion.id, isKnownChecked);
    isAdvancingRef.current = true;
    advance();
  }, [currentQuestion, stepIndex, stepCount, isKnownChecked, advance]);

  const handleSkip = useCallback(() => {
    if (!currentQuestion) return;
    if (isAdvancingRef.current) return;
    isAdvancingRef.current = true;
    advance();
  }, [currentQuestion, advance]);

  const handleJump = useCallback(
    (index: number) => {
      const target = questions[index];
      if (!target) return;
      if (isAdvancingRef.current) return;
      goToQuestion(index, getQuestionRecord(target.id)?.is_known ?? false);
    },
    [questions, goToQuestion],
  );

  const handlePrev = useCallback(() => handleJump(currentIndex - 1), [handleJump, currentIndex]);

  const handleFlip = useCallback(() => setIsFlipped(true), []);

  const toggleKnown = useCallback(() => setIsKnownChecked((checked) => !checked), []);

  const handleRetry = useCallback(() => {
    setIsFlipped(false);
    setRecallInput('');
    setIsKnownChecked(false);
  }, []);

  const isStudying = phase === PHASE.study;
  useAdvanceKeys({ isActive: isStudying && !isLearning, isFlipped, onFlip: handleFlip, onNext: handleNext });
  const { isNewCard, isRecheckCard } = useCardRecord(currentQuestion?.id, isStudying);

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
    isNewCard,
    isRecheckCard,
    isKnownChecked,
    toggleKnown,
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
