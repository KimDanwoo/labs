'use client';

import { useInitialStudySettings } from '@views/learn/model/hooks/useInitialStudySettings';
import { useLearnFlowContext } from '@views/learn/model/hooks/useLearnFlowContext';
import type { StudySetupSource } from '@views/learn/model/hooks/useStudySetup';

export function useLearnSetupSource(): StudySetupSource {
  const flow = useLearnFlowContext();
  const initialSettings = useInitialStudySettings(flow.lastSettings);

  if (flow.categoriesError) throw new Error('학습 카테고리를 불러오지 못했습니다.', { cause: flow.categoriesError });
  if (flow.loadError) throw flow.loadError;

  return {
    categories: flow.categories,
    isLoadingCategories: flow.isLoadingCategories,
    initialSettings,
    isStarting: flow.isStarting,
    isEmpty: flow.isEmpty,
    onStart: flow.startStudy,
    onResume: flow.resumeStudy,
  };
}
