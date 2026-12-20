import { useAskSheet } from '@views/gostop/model/hooks/useAskSheet';
import { useMemo } from 'react';

export interface ChongtongSheetControl {
  isChongtongOpen: boolean;
  isChongtongClosed: boolean;
  openChongtong: () => void;
  closeChongtong: () => void;
}

export const useChongtongSheet = (isAsked: boolean): ChongtongSheetControl => {
  const { isOpen, isClosed, open, close } = useAskSheet(isAsked);

  return useMemo(
    () => ({ isChongtongOpen: isOpen, isChongtongClosed: isClosed, openChongtong: open, closeChongtong: close }),
    [isOpen, isClosed, open, close],
  );
};
