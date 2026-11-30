import { GAME_ACTION, SIDE } from '@views/gostop/config/game';
import type { ShakeAskControl } from '@views/gostop/model/hooks/useShakeAsk';
import type { Act } from '@views/gostop/model/hooks/useStoryDeal';
import type { TapGuard } from '@views/gostop/model/hooks/useTapGuard';
import type { GameAction } from '@views/gostop/model/types/gostop';
import { useMemo } from 'react';

export interface GameActions {
  deal: () => void;
  play: (card: number) => void;
  answerShake: (shake: boolean) => void;
  claimChongtong: (claim: boolean) => void;
  setGukjin: (asPi: boolean) => void;
  choose: (pick: number) => void;
  pass: () => void;
  go: () => void;
  stop: () => void;
}

interface GameActionsInput {
  act: Act;
  deal: () => void;
  shakable: ReadonlySet<number>;
  shakeAsk: ShakeAskControl;
  guard: TapGuard;
}

export const useGameActions = ({ act, deal, shakable, shakeAsk, guard }: GameActionsInput): GameActions => {
  const { shakeAsk: askedCard, askShake, cancelShake } = shakeAsk;

  return useMemo(() => {
    const answer = (action: GameAction) => {
      guard.hush();
      act(action);
    };
    const handInput = (action: () => void) => {
      if (!guard.isHushed()) action();
    };

    return {
      deal,
      play: (card: number) =>
        handInput(() => (shakable.has(card) ? askShake(card) : act({ type: GAME_ACTION.PLAY, side: SIDE.ME, card }))),
      answerShake: (shake: boolean) => {
        cancelShake();
        if (askedCard !== null) answer({ type: GAME_ACTION.PLAY, side: SIDE.ME, card: askedCard, shake });
      },
      claimChongtong: (claim: boolean) => answer({ type: GAME_ACTION.CHONGTONG, side: SIDE.ME, claim }),
      setGukjin: (asPi: boolean) => act({ type: GAME_ACTION.GUKJIN, side: SIDE.ME, asPi }),
      choose: (pick: number) => answer({ type: GAME_ACTION.CHOOSE, side: SIDE.ME, pick }),
      pass: () => handInput(() => act({ type: GAME_ACTION.PASS, side: SIDE.ME })),
      go: () => answer({ type: GAME_ACTION.GO, side: SIDE.ME }),
      stop: () => answer({ type: GAME_ACTION.STOP, side: SIDE.ME }),
    };
  }, [act, deal, shakable, askedCard, askShake, cancelShake, guard]);
};
