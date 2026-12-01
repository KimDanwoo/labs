'use client';

import { getKnownState, getLocalProgress, KNOWN_STATE, recordReview } from '@entities/progress';
import type { FollowUp, Question } from '@entities/question';
import { getStepContent, type StepContent } from '@views/learn/lib/stepContent';
import { PHASE, type StudyPhase } from '@views/learn/model/constants/study';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

interface UseCardStudySessionOptions {
  questions: Question[];
  phase: StudyPhase;
  onComplete: () => void;
}

export interface CardStudySession {
  currentIndex: number;
  totalCount: number;
  currentQuestion: Question | undefined;
  currentFollowUp: FollowUp | undefined;
  content: StepContent;
  stepIndex: number;
  stepCount: number;
  isLastStep: boolean;
  isFlipped: boolean;
  recallInput: string;
  setRecallInput: (v: string) => void;
  progressPercent: number;
  isNewCard: boolean;
  isRecheckCard: boolean;
  isKnownChecked: boolean;
  toggleKnown: () => void;
  handleFlip: () => void;
  handleNext: () => void;
  handleSkip: () => void;
  handleRetry: () => void;
  resetStudy: () => void;
}

export function useCardStudySession({ questions, phase, onComplete }: UseCardStudySessionOptions): CardStudySession {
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

  const resetStudy = useCallback(() => {
    setCurrentIndex(0);
    setStepIndex(0);
    setIsFlipped(false);
    setRecallInput('');
    setIsKnownChecked(false);
    isAdvancingRef.current = false;
  }, []);

  const advance = useCallback(() => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((i) => i + 1);
      setStepIndex(0);
      setIsFlipped(false);
      setRecallInput('');
      setIsKnownChecked(false);
      requestAnimationFrame(() => {
        isAdvancingRef.current = false;
      });
    } else {
      isAdvancingRef.current = false;
      onComplete();
    }
  }, [currentIndex, questions.length, onComplete]);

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

  const handleFlip = useCallback(() => setIsFlipped(true), []);

  const toggleKnown = useCallback(() => setIsKnownChecked((checked) => !checked), []);

  const handleRetry = useCallback(() => {
    setIsFlipped(false);
    setRecallInput('');
    setIsKnownChecked(false);
  }, []);

  useEffect(() => {
    if (phase !== PHASE.study) return undefined;

    function handleKeyDown(e: KeyboardEvent) {
      const isTypingInField = e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLInputElement;
      const isOnButton = e.target instanceof HTMLButtonElement;
      const isAdvanceKey = e.key === ' ' || e.key === 'Enter';
      if (isTypingInField) return;
      if (isOnButton) return;
      if (!isAdvanceKey) return;

      e.preventDefault();
      if (isFlipped) handleNext();
      else setIsFlipped(true);
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [phase, isFlipped, handleNext]);

  const progressSnapshot = useMemo(() => {
    if (phase !== PHASE.study) return {};
    return getLocalProgress();
  }, [phase]);

  const isNewCard = useMemo(() => {
    if (!currentQuestion) return true;
    return !progressSnapshot[currentQuestion.id];
  }, [currentQuestion, progressSnapshot]);

  const isRecheckCard = useMemo(() => {
    if (!currentQuestion) return false;
    return getKnownState(progressSnapshot[currentQuestion.id]) === KNOWN_STATE.recheck;
  }, [currentQuestion, progressSnapshot]);

  return {
    currentIndex,
    totalCount: questions.length,
    currentQuestion,
    currentFollowUp,
    content: getStepContent(currentQuestion, currentFollowUp),
    stepIndex,
    stepCount,
    isLastStep: stepIndex + 1 >= stepCount,
    isFlipped,
    recallInput,
    setRecallInput,
    progressPercent,
    isNewCard,
    isRecheckCard,
    isKnownChecked,
    toggleKnown,
    handleFlip,
    handleNext,
    handleSkip,
    handleRetry,
    resetStudy,
  };
}
