import { Button } from '@shared/ui/button';
import { replayLabelOf } from '@views/gostop/lib/storyView';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import { ResultBanner } from '@views/gostop/ui/ResultBanner';
import { ResultLedger } from '@views/gostop/ui/ResultLedger';
import { ResultRecordLine } from '@views/gostop/ui/ResultRecordLine';
import { ResultRival } from '@views/gostop/ui/ResultRival';
import { ResultStageClear } from '@views/gostop/ui/ResultStageClear';

export function ResultSheetBody() {
  const { deal, stageClear } = useGostopContext();

  return (
    <>
      <ResultBanner />
      <ResultRival />
      <ResultStageClear />
      <ResultLedger />
      <ResultRecordLine />
      <Button size="l" isFull onClick={deal} className="mt-3">
        {replayLabelOf(stageClear)}
      </Button>
    </>
  );
}
