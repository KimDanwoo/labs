import { PHASE, SIDE } from '@views/gostop/config/game';
import { WIN_SCORE } from '@views/gostop/config/score';
import { closeHand, closingResultOf, forfeitLossOf, isHandInProgress } from '@views/gostop/lib/forfeit';
import { INITIAL_WALLET } from '@views/gostop/lib/money';
import { EMPTY_RECORD } from '@views/gostop/lib/record';
import { INITIAL_STATE } from '@views/gostop/model/reducer/gameReducer';
import type { GameState } from '@views/gostop/model/types/gostop';
import type { Wallet } from '@views/gostop/model/types/money';
import { describe, expect, it } from 'vitest';

const STAKE = 100;
const GAME_ID = 'hand-1';
const playing: GameState = { ...INITIAL_STATE, phase: PHASE.PLAY, carry: 2 };
const wallet: Wallet = { ...INITIAL_WALLET, money: { [SIDE.ME]: 5000, [SIDE.COMPUTER]: 5000 } };

describe('forfeit', () => {
  it('asks before closing only a hand still being played', () => {
    expect(isHandInProgress(playing, GAME_ID)).toBe(true);
    expect(isHandInProgress(playing, null)).toBe(false);
    expect(isHandInProgress({ ...playing, phase: PHASE.READY }, GAME_ID)).toBe(false);
    expect(isHandInProgress({ ...playing, phase: PHASE.OVER }, GAME_ID)).toBe(false);
  });

  it('settles a hand left midway as a minimum loss times the carry', () => {
    const result = closingResultOf(playing, GAME_ID);
    expect(result?.winner).toBe(SIDE.COMPUTER);
    expect(result?.points).toBe(WIN_SCORE * 2);
    expect(forfeitLossOf(wallet, playing, STAKE)).toBe(WIN_SCORE * 2 * STAKE);
  });

  it('closes a finished hand with its real result and an empty table with none', () => {
    const over = { ...playing, phase: PHASE.OVER, result: null };
    expect(closingResultOf(over, GAME_ID)).toBeNull();
    expect(closingResultOf({ ...playing, phase: PHASE.READY }, GAME_ID)).toBeNull();
  });

  it('takes the loss and counts it once', () => {
    const result = closingResultOf(playing, GAME_ID);
    if (!result) throw new Error('expected a forfeit result');
    const closed = closeHand({ wallet, record: EMPTY_RECORD }, GAME_ID, result, STAKE);
    expect(closed.wallet.money[SIDE.ME]).toBe(5000 - WIN_SCORE * 2 * STAKE);
    expect(closed.record.losses).toBe(1);
    expect(closeHand(closed, GAME_ID, result, STAKE)).toEqual(closed);
  });
});
