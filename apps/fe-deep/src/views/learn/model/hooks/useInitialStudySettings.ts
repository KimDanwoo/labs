'use client';

import { useSearchParams } from 'next/navigation';
import { useMemo } from 'react';

import { CUSTOM_SET_QUERY_PARAM } from '@entities/custom-set';

import { DEFAULT_SETTINGS, STUDY_SCOPE, type StudySettings } from '@views/learn/model/constants/study';

export function useInitialStudySettings(fallback: StudySettings | null): StudySettings {
  const setId = useSearchParams().get(CUSTOM_SET_QUERY_PARAM);
  return useMemo(() => {
    if (setId) return { ...DEFAULT_SETTINGS, scope: STUDY_SCOPE.custom, customSetId: setId };
    return fallback ?? DEFAULT_SETTINGS;
  }, [setId, fallback]);
}
