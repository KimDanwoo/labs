import { useStudySessionContext } from '@views/learn/model/hooks/useStudySessionContext';
import { CardJumpSheet } from '@views/learn/ui/session/jump/CardJumpSheet';

export function StudySessionCounter() {
  const { currentIndex, totalCount, isHavrutaStage, isReady } = useStudySessionContext();
  if (!isReady) return null;
  const label = `${currentIndex + 1} / ${totalCount}`;

  if (isHavrutaStage) return <span className="text-sm font-normal tabular-nums text-muted-foreground">{label}</span>;
  return <CardJumpSheet label={label} />;
}
