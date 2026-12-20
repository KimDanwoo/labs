'use client';

import { SAVED_GAME_KEY } from '@shared/config/accountStorage';
import { useSavedGame } from '@shared/lib/useSavedGame';
import { PLAYBACK_ACTION } from '@views/gostop/config/playback';
import { parseSavedHand, savedHandOf } from '@views/gostop/lib/savedHand';
import type { PlaybackAction, PlaybackState, SavedHand } from '@views/gostop/model/types/playback';
import { useCallback, useMemo, type Dispatch } from 'react';

interface SavedHandInput {
  playback: PlaybackState;
  dispatch: Dispatch<PlaybackAction>;
  heldStake: number | null;
  holdStake: (stake: number) => void;
}

export const useSavedHand = ({ playback, dispatch, heldStake, holdStake }: SavedHandInput): void => {
  const { gameId, game, log } = playback;
  const restore = useCallback(
    (saved: SavedHand) => {
      holdStake(saved.stake);
      dispatch({ type: PLAYBACK_ACTION.RESTORE, gameId: saved.gameId, log: saved.log });
    },
    [dispatch, holdStake],
  );
  const snapshot = useMemo(
    () => savedHandOf({ gameId, phase: game.phase, log, stake: heldStake }),
    [gameId, game.phase, log, heldStake],
  );
  useSavedGame({ key: SAVED_GAME_KEY.GOSTOP_HAND, parse: parseSavedHand, restore, snapshot });
};
