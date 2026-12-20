import { BottomSheet } from '@shared/ui/bottom-sheet';
import { Button } from '@shared/ui/button';
import { NONOGRAM_COPY } from '@views/nonogram/config/copy';
import { NONOGRAM_DIFFICULTY } from '@views/nonogram/config/difficulty';
import { LEVEL_LABEL } from '@views/nonogram/config/game';
import { useNonogramContext } from '@views/nonogram/model/hooks/useNonogramContext';

export function ConfirmSheet() {
  const { confirm } = useNonogramContext();
  const { size } = NONOGRAM_DIFFICULTY[confirm.level];

  return (
    <BottomSheet isOpen={confirm.isOpen} onClose={confirm.dismiss} title={NONOGRAM_COPY.confirmTitle}>
      <div className="space-y-2 text-center">
        <p className="text-lg font-semibold text-text-primary">
          {LEVEL_LABEL[confirm.level]} · {size}×{size}
        </p>
        <p className="text-sm text-text-secondary break-keep">{NONOGRAM_COPY.confirmMessage}</p>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-2">
        <Button variant="weak" size="l" onClick={confirm.dismiss}>
          {NONOGRAM_COPY.confirmKeep}
        </Button>
        <Button size="l" onClick={confirm.accept}>
          {NONOGRAM_COPY.newGame}
        </Button>
      </div>
    </BottomSheet>
  );
}
