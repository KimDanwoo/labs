import { formatTime } from '@shared/lib/formatTime';
import { useDismissible } from '@shared/lib/useDismissible';
import { BottomSheet } from '@shared/ui/bottom-sheet';
import { SuccessIcon } from '@shared/ui/SuccessIcon';
import { NONOGRAM_COPY } from '@views/nonogram/config/copy';
import { LEVEL_LABEL } from '@views/nonogram/config/game';
import { useElapsedContext } from '@views/nonogram/model/hooks/useElapsedContext';
import { useNonogramContext } from '@views/nonogram/model/hooks/useNonogramContext';
import { NextLevelButtons } from '@views/nonogram/ui/NextLevelButtons';

export function ResultSheet() {
  const { isSolved, level, boardSize } = useNonogramContext();
  const seconds = useElapsedContext();
  const { isOpen, dismiss } = useDismissible(isSolved);

  return (
    <BottomSheet isOpen={isOpen} onClose={dismiss} title={NONOGRAM_COPY.resultTitle}>
      <div className="space-y-4 text-center">
        <SuccessIcon />
        <div>
          <p className="text-sm text-text-secondary">{NONOGRAM_COPY.resultTime}</p>
          <p className="text-3xl font-bold text-text-primary font-tabular">{formatTime(seconds)}</p>
          <p className="mt-1 text-sm text-text-secondary">
            {LEVEL_LABEL[level]} · {boardSize}×{boardSize}
          </p>
        </div>
      </div>
      <div className="mt-6">
        <NextLevelButtons />
      </div>
    </BottomSheet>
  );
}
