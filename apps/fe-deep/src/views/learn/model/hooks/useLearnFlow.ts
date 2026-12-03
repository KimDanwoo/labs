'use client';

import { useQuery } from '@tanstack/react-query';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useState, useTransition } from 'react';

import { LEARN_PATH } from '@entities/custom-set';
import { getCurrentStreak } from '@entities/progress';
import { getAllCategories, type Category, type Question } from '@entities/question';

import { clearLearnProgress } from '@views/learn/api/learnProgressStorage';
import { loadSavedStudy } from '@views/learn/api/loadSavedStudy';
import { loadStudyQuestions } from '@views/learn/api/loadStudyQuestions';
import { CATEGORIES_QUERY_KEY } from '@views/learn/config/queryKeys';
import type { LearnProgress } from '@views/learn/lib/learnProgress';
import { learnQuestionPath } from '@views/learn/lib/learnQuestionPath';
import { queueIndexOf } from '@views/learn/lib/studyQueue';
import type { StudySettings } from '@views/learn/model/constants/study';

export interface ActiveStudy {
  settings: StudySettings;
  questions: Question[];
}

export interface StudyResult {
  questionCount: number;
  streak: number;
}

export interface LearnFlow {
  study: ActiveStudy | null;
  lastSettings: StudySettings | null;
  result: StudyResult | null;
  advancedQuestionId: string | null;
  categories: Category[];
  isLoadingCategories: boolean;
  categoriesError: Error | null;
  isStarting: boolean;
  isEmpty: boolean;
  loadError: Error | null;
  startStudy: (settings: StudySettings) => void;
  resumeStudy: (progress: LearnProgress) => void;
  restoreStudy: (progress: LearnProgress, questionId: string) => Promise<boolean>;
  advanceTo: (questionId: string) => void;
  finishStudy: (questionCount: number) => void;
  exitStudy: () => void;
  restart: () => void;
}

export function useLearnFlow(): LearnFlow {
  const router = useRouter();
  const pathname = usePathname();
  const [study, setStudy] = useState<ActiveStudy | null>(null);
  const [lastSettings, setLastSettings] = useState<StudySettings | null>(null);
  const [result, setResult] = useState<StudyResult | null>(null);
  const [advancedQuestionId, setAdvancedQuestionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isNavigating, startNavigation] = useTransition();
  const [isEmpty, setIsEmpty] = useState(false);
  const [loadError, setLoadError] = useState<Error | null>(null);

  const categories = useQuery({ queryKey: CATEGORIES_QUERY_KEY, queryFn: () => getAllCategories() });

  const openStudy = (next: ActiveStudy, questionId: string) => {
    startNavigation(() => {
      setStudy(next);
      setLastSettings(next.settings);
      setAdvancedQuestionId(null);
      router.push(learnQuestionPath(questionId));
    });
  };

  const showEmpty = () => {
    setIsEmpty(true);
    const isOnSetup = pathname === LEARN_PATH;
    if (!isOnSetup) router.push(LEARN_PATH);
  };

  const startStudy = async (settings: StudySettings) => {
    setLastSettings(settings);
    setIsEmpty(false);
    setIsLoading(true);
    try {
      const questions = await loadStudyQuestions(settings, categories.data ?? []);
      const [first] = questions;
      if (first) openStudy({ settings, questions }, first.id);
      else showEmpty();
    } catch (cause) {
      setLoadError(new Error('학습 문제를 불러오지 못했습니다.', { cause }));
    } finally {
      setIsLoading(false);
    }
  };

  const resumeStudy = async (progress: LearnProgress) => {
    setIsLoading(true);
    try {
      const restored = await loadSavedStudy(progress);
      const current = restored?.questions[restored.currentIndex];
      const canResume = restored !== null && current !== undefined;
      if (!canResume) {
        clearLearnProgress();
        return;
      }
      openStudy(restored, current.id);
    } catch (cause) {
      setLoadError(new Error('이어서 학습할 문제를 불러오지 못했습니다.', { cause }));
    } finally {
      setIsLoading(false);
    }
  };

  const restoreStudy = useCallback(async (progress: LearnProgress, questionId: string) => {
    try {
      const restored = await loadSavedStudy(progress);
      const canRestore = restored !== null && queueIndexOf(restored.questions, questionId) >= 0;
      if (!canRestore) return false;
      setStudy(restored);
      setLastSettings(restored.settings);
      return true;
    } catch (cause) {
      setLoadError(new Error('이어서 학습할 문제를 불러오지 못했습니다.', { cause }));
      return false;
    }
  }, []);

  const advanceTo = (questionId: string) => {
    setAdvancedQuestionId(questionId);
    router.push(learnQuestionPath(questionId));
  };

  const finishStudy = (questionCount: number) => {
    startNavigation(() => {
      setResult({ questionCount, streak: getCurrentStreak() });
      setStudy(null);
      router.push(LEARN_PATH);
    });
  };

  const exitStudy = () => router.push(LEARN_PATH);

  const restart = () => setResult(null);

  return {
    study,
    lastSettings,
    result,
    advancedQuestionId,
    categories: categories.data ?? [],
    isLoadingCategories: categories.isPending,
    categoriesError: categories.error,
    isStarting: isLoading || isNavigating,
    isEmpty,
    loadError,
    startStudy,
    resumeStudy,
    restoreStudy,
    advanceTo,
    finishStudy,
    exitStudy,
    restart,
  };
}
