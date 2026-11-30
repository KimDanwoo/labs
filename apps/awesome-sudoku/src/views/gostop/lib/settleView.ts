import {
  GOSTOP_COPY,
  MONEY_COPY,
  PPUK_COPY,
  RESULT_CAPTION,
  SPECIAL_CAPTION,
  STOP_MONEY_LABEL,
} from '@views/gostop/config/copy';
import { SIDE } from '@views/gostop/config/game';
import { carryNextLine, isCarried } from '@views/gostop/lib/carryView';
import { netPointsOf, settlementOf, wonPointsOf } from '@views/gostop/lib/money';
import { flowOf, purseNameOf } from '@views/gostop/lib/moneyView';
import { outcomeOf } from '@views/gostop/lib/view';
import type { RivalCopy } from '@views/gostop/model/types/copy';
import type { GameResult, Side } from '@views/gostop/model/types/gostop';
import type { Settlement, Wallet } from '@views/gostop/model/types/money';
import type { MoneyFlow, Outcome } from '@views/gostop/model/types/view';

export interface BonusLine {
  side: Side;
  name: string;
  points: number;
}

export interface StopMoney {
  flow: MoneyFlow;
  label: string;
  amount: number;
}

type Twist = `${Outcome}:${MoneyFlow}`;

const SIDES: readonly Side[] = [SIDE.ME, SIDE.COMPUTER];
const SENTENCE_JOIN = '. ';

export const hasPpukBonus = (bonus: Record<Side, number>): boolean => SIDES.some((side) => bonus[side] > 0);

export const bonusLinesOf = (bonus: Record<Side, number>, rival: RivalCopy): BonusLine[] =>
  SIDES.filter((side) => bonus[side] > 0).map((side) => ({
    side,
    name: purseNameOf(side, rival),
    points: bonus[side],
  }));

export const bonusPointsLabel = (points: number): string => `${points}${PPUK_COPY.bonusUnit}`;

const pointsOf = (value: number): string => `${Math.abs(value)}${GOSTOP_COPY.points}`;

const leadTerm = (value: number): string => `${value < 0 ? MONEY_COPY.minus : ''}${pointsOf(value)}`;

const nextTerm = (value: number): string => `${value < 0 ? MONEY_COPY.minus : MONEY_COPY.plus} ${pointsOf(value)}`;

export function netFormulaOf(result: GameResult): string {
  const terms = [wonPointsOf(result), result.bonus[SIDE.ME], -result.bonus[SIDE.COMPUTER]].filter(
    (value) => value !== 0,
  );
  const [lead, ...rest] = terms;
  if (lead === undefined) return '';
  if (rest.length === 0) return '';
  const body = [leadTerm(lead), ...rest.map(nextTerm)].join(' ');
  return `${body} ${MONEY_COPY.equals} ${leadTerm(netPointsOf(result))}`;
}

export function stopMoneyOf(wallet: Wallet, stop: GameResult): StopMoney {
  const settlement = settlementOf(wallet, stop);
  const flow = flowOf(settlement);
  return { flow, label: STOP_MONEY_LABEL[flow], amount: settlement.amount };
}

const TWIST_CAPTION: Partial<Record<Twist, (points: number) => string>> = {
  'win:loss': (points) => `${PPUK_COPY.winPaid} ${points}${PPUK_COPY.paidTail}`,
  'lose:gain': (points) => `${PPUK_COPY.loseGained} ${points}${PPUK_COPY.gainedTail}`,
  'win:even': () => PPUK_COPY.evened,
  'lose:even': () => PPUK_COPY.evened,
  'draw:gain': () => PPUK_COPY.drawSettled,
  'draw:loss': () => PPUK_COPY.drawSettled,
};

function plainCaption(outcome: Outcome, result: GameResult | null): string {
  const special = result?.special ?? null;
  if (outcome === 'draw') return RESULT_CAPTION[outcome];
  return special ? SPECIAL_CAPTION[special][outcome] : RESULT_CAPTION[outcome];
}

function settledCaption(outcome: Outcome, result: GameResult | null, settlement: Settlement | null): string {
  const twist = settlement ? TWIST_CAPTION[`${outcome}:${flowOf(settlement)}`] : undefined;
  if (!twist) return plainCaption(outcome, result);
  return twist(settlement?.points ?? 0);
}

export function resultCaptionOf(result: GameResult | null, settlement: Settlement | null, nextCarry: number): string {
  const outcome = outcomeOf(result);
  const caption = settledCaption(outcome, result, settlement);
  const carryLine = outcome === 'draw' ? carryNextLine(nextCarry) : '';
  return carryLine ? `${caption}${SENTENCE_JOIN}${carryLine}` : caption;
}

export const hasMultiplierOf = (result: GameResult): boolean =>
  [result.goCount, result.baks.length, result.shakes].some((count) => count > 0) || isCarried(result.carry);

export const isLedgerShown = (result: GameResult | null): boolean =>
  result !== null && (result.winner !== null || hasPpukBonus(result.bonus));

export const stopCappedNote = (flow: MoneyFlow, rival: RivalCopy): string =>
  flow === 'loss' ? MONEY_COPY.stopCappedLoss : rival.stopCapped;

export function ppukBonusLine(bonus: Record<Side, number>, rival: RivalCopy): string {
  const lines = bonusLinesOf(bonus, rival);
  if (lines.length === 0) return '';
  const parts = lines.map((line) => `${line.name} ${bonusPointsLabel(line.points)}`).join(', ');
  return `${PPUK_COPY.bonusRow} ${parts}.`;
}
