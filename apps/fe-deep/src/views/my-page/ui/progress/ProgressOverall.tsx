import { Card } from '@shared/ui/Card';
import { Progress } from '@shared/ui/Progress';

import { NOT_LOADED } from '@views/my-page/config/progress';
import { useProgressStatsContext } from '@views/my-page/model/hooks/useProgressStatsContext';

export function ProgressOverall() {
  const { stats, overallPercent } = useProgressStatsContext();
  const recheckCount = stats?.recheck ?? 0;

  return (
    <Card className="mb-8 shadow-sm">
      <Card.Content className="p-6">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-normal">알았어요 비율</span>
          <span className="text-sm font-normal tabular-nums text-primary">
            {stats ? `${overallPercent}%` : NOT_LOADED}
          </span>
        </div>
        <Progress value={overallPercent} className="h-2" />
        {recheckCount > 0 && (
          <p className="mt-3 text-sm text-muted-foreground">
            다시 확인할 때가 된 질문 <span className="tabular-nums text-foreground">{recheckCount}</span>개 — 학습에서
            &lsquo;모르는 것만&rsquo;으로 시작하면 함께 나와요.
          </p>
        )}
      </Card.Content>
    </Card>
  );
}
