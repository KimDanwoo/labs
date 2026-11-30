import { useAskSheet } from '@views/gostop/model/hooks/useAskSheet';
import { useMemo } from 'react';

export interface DecideSheetControl {
  isDecideOpen: boolean;
  isDecideClosed: boolean;
  openDecide: () => void;
  closeDecide: () => void;
}

export const useDecideSheet = (isDeciding: boolean): DecideSheetControl => {
  const { isOpen, isClosed, open, close } = useAskSheet(isDeciding);

  return useMemo(
    () => ({ isDecideOpen: isOpen, isDecideClosed: isClosed, openDecide: open, closeDecide: close }),
    [isOpen, isClosed, open, close],
  );
};
