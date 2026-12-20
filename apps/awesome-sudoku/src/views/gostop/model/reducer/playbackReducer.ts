import { GAME_ACTION, PHASE } from '@views/gostop/config/game';
import { MOTION, PLAYBACK_ACTION } from '@views/gostop/config/playback';
import { announce } from '@views/gostop/lib/announce';
import { collapseSteps, transitionSteps } from '@views/gostop/lib/playback';
import { rivalCopy } from '@views/gostop/lib/rivalCopy';
import { gameReducer, INITIAL_STATE } from '@views/gostop/model/reducer/gameReducer';
import type { GameAction, GameState } from '@views/gostop/model/types/gostop';
import type { PlaybackAction, PlaybackState } from '@views/gostop/model/types/playback';

export const INITIAL_PLAYBACK: PlaybackState = {
  game: INITIAL_STATE,
  steps: [],
  cursor: 0,
  gameId: null,
  announcement: '',
  log: [],
};

const RESTART_ACTIONS: ReadonlySet<string> = new Set([GAME_ACTION.DEAL, GAME_ACTION.RESET]);

export const isPlaybackRunning = (state: PlaybackState): boolean => state.cursor < state.steps.length;

type Apply = Extract<PlaybackAction, { type: typeof PLAYBACK_ACTION.APPLY }>;
type Restore = Extract<PlaybackAction, { type: typeof PLAYBACK_ACTION.RESTORE }>;

function loggedAfter(log: readonly GameAction[], action: GameAction): readonly GameAction[] {
  if (action.type === GAME_ACTION.DEAL) return [action];
  if (action.type === GAME_ACTION.RESET) return [];
  return [...log, action];
}

function apply(state: PlaybackState, { action, motion, rival, gameId, intro }: Apply): PlaybackState {
  const isLocked = isPlaybackRunning(state) && !RESTART_ACTIONS.has(action.type);
  if (isLocked) return state;
  const game = gameReducer(state.game, action);
  if (game === state.game) return state;
  const steps = transitionSteps(state.game, game, action);
  return {
    game,
    steps: motion === MOTION.REDUCED ? collapseSteps(steps) : steps,
    cursor: 0,
    gameId: gameId ?? (action.type === GAME_ACTION.RESET ? null : state.gameId),
    announcement: [intro, announce(state.game, game, action, rivalCopy(rival))].filter(Boolean).join(' '),
    log: loggedAfter(state.log, action),
  };
}

function replayedStrictly(state: GameState | null, action: GameAction): GameState | null {
  if (!state) return null;
  const next = gameReducer(state, action);
  const isApplied = next !== state && next.phase !== PHASE.READY;
  return isApplied ? next : null;
}

export function replayHand(log: readonly GameAction[]): GameState | null {
  const [first, ...rest] = log;
  if (first?.type !== GAME_ACTION.DEAL) return null;
  const game = rest.reduce(replayedStrictly, gameReducer(INITIAL_STATE, first));
  const isUnfinished = game !== null && game.phase !== PHASE.OVER;
  return isUnfinished ? game : null;
}

function restore(state: PlaybackState, { gameId, log }: Restore): PlaybackState {
  const isFresh = state.game.phase === PHASE.READY && state.gameId === null;
  if (!isFresh) return state;
  const game = replayHand(log);
  return game ? { ...INITIAL_PLAYBACK, game, gameId, log } : state;
}

export function playbackReducer(state: PlaybackState, action: PlaybackAction): PlaybackState {
  if (action.type === PLAYBACK_ACTION.ADVANCE) {
    return action.steps === state.steps ? { ...state, cursor: state.cursor + 1 } : state;
  }
  if (action.type === PLAYBACK_ACTION.RESTORE) return restore(state, action);
  return apply(state, action);
}
