import { GUKJIN_ID, GUKJIN_PI_ID } from '@views/gostop/config/cards';
import { GOSTOP_COPY, GUKJIN_COPY } from '@views/gostop/config/copy';
import { GAME_ACTION, PHASE } from '@views/gostop/config/game';
import { WIN_SCORE } from '@views/gostop/config/score';
import { hasGukjin, isGukjinPi, withGukjin } from '@views/gostop/lib/gukjin';
import { scoreOf } from '@views/gostop/lib/score';
import { gameReducer } from '@views/gostop/model/reducer/gameReducer';
import type { GameState, Side } from '@views/gostop/model/types/gostop';
import type { GukjinBlock, GukjinShift } from '@views/gostop/model/types/view';

export interface GukjinView {
  isPi: boolean;
  canSwitch: boolean;
  points: number;
  switchedPoints: number;
  block: GukjinBlock | null;
}

const blockOf = (switchedPoints: number): GukjinBlock => (switchedPoints < WIN_SCORE ? 'winScore' : 'goScore');

function switchBlock(game: GameState, side: Side, switchedPoints: number, canSwitch: boolean): GukjinBlock | null {
  const isDeciding = game.phase === PHASE.DECIDE && game.turn === side;
  const isBlocked = isDeciding && !canSwitch;
  return isBlocked ? blockOf(switchedPoints) : null;
}

export function gukjinViewOf(game: GameState, captured: readonly number[], side: Side): GukjinView | null {
  if (!hasGukjin(captured)) return null;
  const isPi = isGukjinPi(captured);
  const switchedPoints = scoreOf(withGukjin(captured, !isPi)).total;
  const canSwitch = gameReducer(game, { type: GAME_ACTION.GUKJIN, side, asPi: !isPi }) !== game;
  return {
    isPi,
    canSwitch,
    points: scoreOf(captured).total,
    switchedPoints,
    block: switchBlock(game, side, switchedPoints, canSwitch),
  };
}

export const flightKeyOf = (id: number): number => (id === GUKJIN_PI_ID ? GUKJIN_ID : id);

export function gukjinShiftOf(before: readonly number[], after: readonly number[]): GukjinShift | null {
  if (!hasGukjin(after)) return null;
  const wasPi = isGukjinPi(before);
  const isPi = isGukjinPi(after);
  if (wasPi === isPi) return null;
  return isPi ? 'pi' : 'yeol';
}

export const gukjinNoteOf = (view: GukjinView): string =>
  view.block ? GUKJIN_COPY.block[view.block] : GUKJIN_COPY.waiting;

const pointsLabel = (points: number): string => `${points}${GOSTOP_COPY.points}`;

export function gukjinLabelOf(view: GukjinView): string {
  const now = `${GUKJIN_COPY.now} ${pointsLabel(view.points)}`;
  const tail = view.canSwitch ? `${GUKJIN_COPY.switched} ${pointsLabel(view.switchedPoints)}` : gukjinNoteOf(view);
  return [GUKJIN_COPY.switchLabel, now, tail].join(', ');
}
