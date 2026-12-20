import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import { ResultNextRival } from '@views/gostop/ui/ResultNextRival';
import { StoryFinish } from '@views/gostop/ui/StoryFinish';

export function ResultStageClear() {
  const { stageClear } = useGostopContext();
  if (!stageClear) return null;
  if (stageClear.next === null) return <StoryFinish />;

  return <ResultNextRival rival={stageClear.next} />;
}
