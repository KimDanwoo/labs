'use client';

import { BookOpen } from 'lucide-react';

import { Button } from '@shared/ui/Button';

import { DEFAULT_SETTINGS } from '@views/learn/model/constants/study';
import { useLearnFlowContext } from '@views/learn/model/hooks/useLearnFlowContext';
import { useStudySessionContext } from '@views/learn/model/hooks/useStudySessionContext';
import { LearnCallout } from '@views/learn/ui/LearnCallout';

export function StudySessionSoloStart() {
  const { isSolo, currentQuestion } = useStudySessionContext();
  const { categories, isStarting, startStudy } = useLearnFlowContext();
  const category = categories.find((item) => item.id === currentQuestion?.category_id);

  if (!isSolo) return null;
  if (!category) return null;

  const handleStart = () => startStudy({ ...DEFAULT_SETTINGS, categorySlug: category.slug });

  return (
    <LearnCallout titleId="learn-solo-title" className="mt-4 mb-0">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <BookOpen aria-hidden className="size-5 shrink-0 text-primary" />
        <div className="min-w-0 break-keep">
          <h2 id="learn-solo-title" className="text-sm font-semibold">
            {category.title} 이어서 학습하기
          </h2>
          <p className="text-xs text-muted-foreground">아직 모르는 {category.title} 질문을 차례로 풀어 봐요</p>
        </div>
      </div>
      <div className="flex justify-end">
        <Button size="sm" onClick={handleStart} disabled={isStarting}>
          학습 시작
        </Button>
      </div>
    </LearnCallout>
  );
}
