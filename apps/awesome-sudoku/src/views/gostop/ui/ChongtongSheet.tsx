import { BottomSheet } from '@shared/ui/bottom-sheet';
import { CHONGTONG_COPY } from '@views/gostop/config/copy';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import { ChongtongSheetBody } from '@views/gostop/ui/ChongtongSheetBody';

export function ChongtongSheet() {
  const { isChongtongOpen, closeChongtong } = useGostopContext();

  return (
    <BottomSheet isOpen={isChongtongOpen} onClose={closeChongtong} title={CHONGTONG_COPY.title}>
      <ChongtongSheetBody />
    </BottomSheet>
  );
}
