import { useQuery } from '@tanstack/react-query';
import { useCallback, useEffect, useState } from 'react';

import { getCurrentStreak, getQuestionRecord } from '@entities/progress';
import { getAllCategories, type Question } from '@entities/question';
import { useLearnQuestionIds } from '@features/learn-content';

import { clearLearnProgress, readLearnProgress } from '@views/learn/api/learnProgressStorage';
import { loadSavedStudy } from '@views/learn/api/loadSavedStudy';
import { loadStudyQuestions } from '@views/learn/api/loadStudyQuestions';
import { CATEGORIES_QUERY_KEY } from '@views/learn/config/queryKeys';
import type { LearnProgress, RestoredStudy } from '@views/learn/lib/learnProgress';
import { PHASE, STUDY_SCOPE, type StudyPhase, type StudySettings } from '@views/learn/model/constants/study';
import { useCardStudySession } from '@views/learn/model/hooks/useCardStudySession';
import { useInitialStudySettings } from '@views/learn/model/hooks/useInitialStudySettings';
import { useSaveLearnProgress } from '@views/learn/model/hooks/useSaveLearnProgress';
import type { StudySetupSource } from '@views/learn/model/hooks/useStudySetup';

export function useLearnFlow() {
  const [phase, setPhase] = useState<StudyPhase>(PHASE.setup);
  const initialSettings = useInitialStudySettings();
  const [settings, setSettings] = useState(initialSettings);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [streak, setStreak] = useState(0);
  const [isEmpty, setIsEmpty] = useState(false);
  const [loadError, setLoadError] = useState<Error | null>(null);

  const categories = useQuery({ queryKey: CATEGORIES_QUERY_KEY, queryFn: () => getAllCategories() });

  const onComplete = useCallback(() => {
    setStreak(getCurrentStreak());
    setPhase(PHASE.done);
  }, []);

  const learnQuestionIds = useLearnQuestionIds();
  const session = useCardStudySession({ questions, phase, learnQuestionIds, onComplete });
  const { resetStudy } = session;
  useSaveLearnProgress({ phase, settings, questions, currentIndex: session.currentIndex });

  const startStudy = async (nextSettings: StudySettings) => {
    setSettings(nextSettings);
    setPhase(PHASE.loading);
    setIsEmpty(false);

    try {
      const loaded = await loadStudyQuestions(nextSettings, categories.data ?? []);
      if (loaded.length === 0) {
        setIsEmpty(true);
        setPhase(PHASE.setup);
        return;
      }
      setQuestions(loaded);
      resetStudy(0, false);
      setPhase(PHASE.study);
    } catch (cause) {
      setLoadError(new Error('학습 문제를 불러오지 못했습니다.', { cause }));
    }
  };

  const applyRestored = useCallback(
    (restored: RestoredStudy | null) => {
      if (!restored) {
        clearLearnProgress();
        setPhase(PHASE.setup);
        return;
      }
      const current = restored.questions[restored.currentIndex];
      const isKnown = current !== undefined && (getQuestionRecord(current.id)?.is_known ?? false);
      setSettings(restored.settings);
      setQuestions(restored.questions);
      resetStudy(restored.currentIndex, isKnown);
      setPhase(PHASE.study);
    },
    [resetStudy],
  );

  const failResume = useCallback((cause: unknown) => {
    setLoadError(new Error('이어서 학습할 문제를 불러오지 못했습니다.', { cause }));
  }, []);

  const resumeStudy = (progress: LearnProgress) => {
    setPhase(PHASE.loading);
    loadSavedStudy(progress).then(applyRestored, failResume);
  };

  const canAutoResume = initialSettings.scope !== STUDY_SCOPE.custom;
  useEffect(() => {
    if (!canAutoResume) return undefined;
    const progress = readLearnProgress();
    if (!progress) return undefined;
    let isActive = true;
    loadSavedStudy(progress).then(
      (restored) => isActive && applyRestored(restored),
      (cause: unknown) => isActive && failResume(cause),
    );
    return () => {
      isActive = false;
    };
  }, [canAutoResume, applyRestored, failResume]);

  const backToSetup = () => {
    setQuestions([]);
    setPhase(PHASE.setup);
  };

  if (categories.error) throw new Error('학습 카테고리를 불러오지 못했습니다.', { cause: categories.error });
  if (loadError) throw loadError;

  const setup: StudySetupSource = {
    categories: categories.data ?? [],
    isLoadingCategories: categories.isPending,
    initialSettings: settings,
    isStarting: phase === PHASE.loading,
    isEmpty,
    onStart: startStudy,
    onResume: resumeStudy,
  };

  return { phase, questionCount: questions.length, streak, backToSetup, setup, session };
}
