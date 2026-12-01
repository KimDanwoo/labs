'use client';

import { useSearchParams } from 'next/navigation';
import { useMemo } from 'react';

import { CUSTOM_SET_QUERY_PARAM } from '@entities/custom-set';

import { DEFAULT_SETTINGS, STUDY_SCOPE, type StudySettings } from '@views/learn/model/constants/study';

export function useInitialStudySettings(): StudySettings {
  const setId = useSearchParams().get(CUSTOM_SET_QUERY_PARAM);
  return useMemo(
    () => (setId ? { ...DEFAULT_SETTINGS, scope: STUDY_SCOPE.custom, customSetId: setId } : DEFAULT_SETTINGS),
    [setId],
  );
}
