import { Button } from '@shared/ui/Button';

import { STUDY_EMPTY_MESSAGE } from '@views/learn/config/setup';
import { useStudySetupContext } from '@views/learn/model/hooks/useStudySetupContext';

export function StudySetupStart() {
  const { settings, isLoadingCategories, isStarting, isEmpty, start } = useStudySetupContext();

  return (
    <>
      <Button
        onClick={start}
        size="lg"
        className="w-full gap-2 h-12 shadow-md hover:shadow-lg transition-all duration-300"
        disabled={isLoadingCategories || isStarting}
      >
        {isStarting ? '문제 불러오는 중...' : '학습 시작'}
      </Button>
      {isEmpty && <p className="text-sm text-muted-foreground text-center">{STUDY_EMPTY_MESSAGE[settings.scope]}</p>}
    </>
  );
}
