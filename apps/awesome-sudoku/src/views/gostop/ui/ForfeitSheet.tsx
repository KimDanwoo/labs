import { BottomSheet } from '@shared/ui/bottom-sheet';
import { FORFEIT_COPY } from '@views/gostop/config/copy';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import { ForfeitSheetBody } from '@views/gostop/ui/ForfeitSheetBody';

export function ForfeitSheet() {
  const { isForfeitOpen, closeForfeit } = useGostopContext();

  return (
    <BottomSheet isOpen={isForfeitOpen} onClose={closeForfeit} title={FORFEIT_COPY.title}>
      <ForfeitSheetBody />
    </BottomSheet>
  );
}
