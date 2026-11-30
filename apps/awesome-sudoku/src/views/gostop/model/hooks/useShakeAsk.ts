import type { TapGuard } from '@views/gostop/model/hooks/useTapGuard';
import { useCallback, useMemo, useState } from 'react';

export interface ShakeAskControl {
  shakeAsk: number | null;
  askShake: (card: number) => void;
  cancelShake: () => void;
}

export const useShakeAsk = (isMyTurn: boolean, hand: readonly number[], guard: TapGuard): ShakeAskControl => {
  const [card, setCard] = useState<number | null>(null);
  const isLive = card !== null && isMyTurn && hand.includes(card);
  const isStale = card !== null && !isLive;

  if (isStale) setCard(null);

  const askShake = useCallback((next: number) => setCard(next), []);
  const cancelShake = useCallback(() => {
    guard.hush();
    setCard(null);
  }, [guard]);

  return useMemo(
    () => ({ shakeAsk: isLive ? card : null, askShake, cancelShake }),
    [isLive, card, askShake, cancelShake],
  );
};
