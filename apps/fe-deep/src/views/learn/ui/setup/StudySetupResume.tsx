'use client';

import { History } from 'lucide-react';

import { Button } from '@shared/ui/Button';

import { clearLearnProgress } from '@views/learn/api/learnProgressStorage';
import { useLearnProgressSnapshot } from '@views/learn/model/hooks/useLearnProgressSnapshot';
import { useStudySetupContext } from '@views/learn/model/hooks/useStudySetupContext';

export function StudySetupResume() {
  const progress = useLearnProgressSnapshot();
  const { isStarting, onResume } = useStudySetupContext();

  if (!progress) return null;

  const handleResume = () => onResume(progress);

  return (
    <section
      aria-labelledby="learn-resume-title"
      className="mb-6 flex flex-col gap-3 rounded-xl border border-primary/30 bg-primary-subtle px-4 py-3 sm:flex-row sm:items-center"
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <History aria-hidden className="size-5 shrink-0 text-primary" />
        <div className="min-w-0 break-keep">
          <h2 id="learn-resume-title" className="text-sm font-semibold">
            이어서 학습하기
          </h2>
          <p className="text-xs tabular-nums text-muted-foreground">
            {progress.currentIndex + 1} / {progress.questionIds.length}번째 카드에서 멈췄어요
          </p>
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="ghost" size="sm" onClick={clearLearnProgress} disabled={isStarting}>
          새로 시작
        </Button>
        <Button size="sm" onClick={handleResume} disabled={isStarting}>
          이어서 하기
        </Button>
      </div>
    </section>
  );
}
