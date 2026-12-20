import { useDismissible } from '@shared/lib/useDismissible';
import { BottomSheet } from '@shared/ui/bottom-sheet';
import { PHASE } from '@views/gostop/config/game';
import { resultTitleOf } from '@views/gostop/lib/storyView';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import { useHeldValue } from '@views/gostop/model/hooks/useHeldValue';
import { GostopContext } from '@views/gostop/model/store/gostopContext';
import { ResultSheetBody } from '@views/gostop/ui/ResultSheetBody';

export function ResultSheet() {
  const game = useGostopContext();
  const isOver = game.phase === PHASE.OVER;
  const { isOpen, dismiss } = useDismissible(isOver);
  const shownGame = useHeldValue(game, isOver);

  return (
    <GostopContext.Provider value={shownGame}>
      <BottomSheet
        isOpen={isOpen}
        onClose={dismiss}
        title={resultTitleOf(shownGame.result, shownGame.stageClear, shownGame.rivalCopy)}
      >
        <ResultSheetBody />
      </BottomSheet>
    </GostopContext.Provider>
  );
}
