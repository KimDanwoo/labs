import { CARDS_PER_MONTH } from '@views/gostop/config/cards';
import { CHONGTONG_COPY, GOSTOP_COPY, MONEY_COPY, PPUK_COPY, RIVAL_COPY } from '@views/gostop/config/copy';
import { PHASE, SIDE, WIN_KIND } from '@views/gostop/config/game';
import { CHONGTONG_SCORE, NO_CARRY } from '@views/gostop/config/score';
import { monthOf } from '@views/gostop/lib/cards';
import { settlementOf } from '@views/gostop/lib/money';
import { formatMoney } from '@views/gostop/lib/moneyView';
import { chongtongResult } from '@views/gostop/lib/score';
import { sortByMonth } from '@views/gostop/lib/view';
import type { GameResult, GameState, Side } from '@views/gostop/model/types/gostop';
import type { Wallet } from '@views/gostop/model/types/money';

export interface ChongtongShown {
  side: Side;
  month: number;
  cards: readonly number[];
}

export function fullMonthCardsOf(hand: readonly number[]): number[] {
  const sorted = sortByMonth(hand);
  return sorted.filter((id) => sorted.filter((other) => monthOf(other) === monthOf(id)).length === CARDS_PER_MONTH);
}

function shownOf(game: GameState, side: Side): ChongtongShown | null {
  const cards = fullMonthCardsOf(game.table.hands[side]);
  const [first] = cards;
  if (first === undefined) return null;
  return { side, month: monthOf(first), cards };
}

export const isChongtongAskedOf = (game: GameState): boolean => game.phase === PHASE.CHONGTONG && game.turn === SIDE.ME;

const isChongtongWin = (result: GameResult | null): boolean => result?.special === WIN_KIND.CHONGTONG;

export function chongtongShownOf(game: GameState): ChongtongShown | null {
  if (isChongtongAskedOf(game)) return shownOf(game, SIDE.ME);
  const winner = game.result?.winner ?? null;
  const isWin = isChongtongWin(game.result) && winner !== null;
  return isWin ? shownOf(game, winner) : null;
}

export const chongtongOfferOf = (game: GameState): GameResult | null =>
  isChongtongAskedOf(game) ? chongtongResult(game, SIDE.ME) : null;

const carryTerm = (carry: number): string =>
  carry > NO_CARRY ? ` ${MONEY_COPY.times} ${PPUK_COPY.carry} ${carry}${CHONGTONG_COPY.timesUnit}` : '';

export function chongtongPayLine(offer: GameResult, wallet: Wallet): string {
  const { amount, stake } = settlementOf(wallet, offer);
  const points = `${CHONGTONG_SCORE}${GOSTOP_COPY.points}${carryTerm(offer.carry)}`;
  const stakeTerm = `${MONEY_COPY.stakePrefix} ${formatMoney(stake)}`;
  const isCapped = amount < offer.points * stake;
  const capped = isCapped ? ` (${RIVAL_COPY.stopCapped})` : '';
  return `${points} ${MONEY_COPY.times} ${stakeTerm} ${MONEY_COPY.equals} ${formatMoney(amount)}${capped}`;
}
