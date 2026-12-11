import type { RandomInt } from '@shared/lib/random';
import { GAME_ACTION, PHASE } from '@views/gostop/config/game';
import { MOTION, PLAYBACK_ACTION } from '@views/gostop/config/playback';
import { RIVAL_ID, STAGES } from '@views/gostop/config/story';
import { shouldGo, turnAction } from '@views/gostop/lib/ai';
import { shuffleDealableDeck } from '@views/gostop/lib/deck';
import { parseSavedHand, savedHandOf } from '@views/gostop/lib/savedHand';
import { INITIAL_PLAYBACK, isPlaybackRunning, playbackReducer } from '@views/gostop/model/reducer/playbackReducer';
import type { GameAction, GameState } from '@views/gostop/model/types/gostop';
import type { PlaybackState, SavedHand } from '@views/gostop/model/types/playback';
import { describe, expect, it } from 'vitest';

const GAME_ID = 'hand-1';
const STAKE = STAGES[0]!.stake;
const TURNS = 6;

const seeded = (seed: number): RandomInt => {
  let value = seed;
  return (bound) => {
    value = (value * 1103515245 + 12345) % 2 ** 31;
    return value % bound;
  };
};

const apply = (state: PlaybackState, action: GameAction): PlaybackState => {
  let current = playbackReducer(state, {
    type: PLAYBACK_ACTION.APPLY,
    action,
    motion: MOTION.REDUCED,
    rival: RIVAL_ID.CHICK,
    gameId: GAME_ID,
  });
  while (isPlaybackRunning(current))
    current = playbackReducer(current, { type: PLAYBACK_ACTION.ADVANCE, steps: current.steps });
  return current;
};

const nextAction = (game: GameState, random: RandomInt): GameAction => {
  const side = game.turn;
  if (game.phase === PHASE.CHONGTONG) return { type: GAME_ACTION.CHONGTONG, side, claim: false };
  if (game.phase === PHASE.DECIDE) return { type: shouldGo(game, side) ? GAME_ACTION.GO : GAME_ACTION.STOP, side };
  return turnAction(game, side, random);
};

const midHand = (seed: number): PlaybackState => {
  const random = seeded(seed);
  let state = apply(INITIAL_PLAYBACK, { type: GAME_ACTION.DEAL, deck: shuffleDealableDeck(random) });
  for (let turn = 0; turn < TURNS; turn += 1) state = apply(state, nextAction(state.game, random));
  return state;
};

const savedOf = (state: PlaybackState): SavedHand | null =>
  savedHandOf({ gameId: state.gameId, phase: state.game.phase, log: state.log, stake: STAKE });

const restore = (saved: SavedHand): PlaybackState =>
  playbackReducer(INITIAL_PLAYBACK, { type: PLAYBACK_ACTION.RESTORE, gameId: saved.gameId, log: saved.log });

const roundTrip = (value: unknown): unknown => JSON.parse(JSON.stringify(value));

describe('하던 맞고 판 이어 하기', () => {
  it('저장한 판을 다시 열면 같은 판, 같은 판 번호로 이어진다', () => {
    const state = midHand(7);
    const saved = parseSavedHand(roundTrip(savedOf(state)));
    expect(saved).not.toBeNull();
    const restored = restore(saved!);
    expect(restored.game).toEqual(state.game);
    expect(restored.gameId).toBe(GAME_ID);
    expect(restored.log).toEqual(state.log);
  });

  it('기록에 규칙에 어긋난 수가 있으면 되살리지 않는다', () => {
    const state = midHand(11);
    const [deal, ...turns] = state.log;
    const tampered = [deal!, ...turns, ...turns.slice(0, 1)];
    expect(restore({ gameId: GAME_ID, stake: STAKE, log: tampered })).toBe(INITIAL_PLAYBACK);
  });

  it('이미 판이 열려 있으면 되살리지 않는다', () => {
    const state = midHand(3);
    expect(playbackReducer(state, { type: PLAYBACK_ACTION.RESTORE, gameId: 'other', log: state.log })).toBe(state);
  });

  it('판이 끝났거나 시작 전이면 저장하지 않는다', () => {
    expect(savedOf(INITIAL_PLAYBACK)).toBeNull();
  });

  it('패가 빠진 덱이나 없는 판돈은 버린다', () => {
    const saved = savedOf(midHand(5))!;
    const deal = saved.log[0]!;
    const shortDeck = deal.type === GAME_ACTION.DEAL ? deal.deck.slice(1) : [];
    expect(parseSavedHand(roundTrip({ ...saved, log: [{ ...deal, deck: shortDeck }] }))).toBeNull();
    expect(parseSavedHand(roundTrip({ ...saved, stake: 123 }))).toBeNull();
  });
});
