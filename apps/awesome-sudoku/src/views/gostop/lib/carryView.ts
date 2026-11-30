import { PPUK_COPY } from '@views/gostop/config/copy';
import { PHASE, SIDE } from '@views/gostop/config/game';
import { NO_CARRY } from '@views/gostop/config/score';
import type { Phase, Side } from '@views/gostop/model/types/gostop';
import type { Wallet } from '@views/gostop/model/types/money';

const SIDES: readonly Side[] = [SIDE.ME, SIDE.COMPUTER];
const WAITING_PHASES: ReadonlySet<Phase> = new Set([PHASE.READY, PHASE.OVER]);

export const isCarried = (carry: number): boolean => carry > NO_CARRY;

export function nextCarryOfWallet(wallet: Wallet): number {
  const isBroke = SIDES.some((side) => wallet.money[side] === 0);
  return isBroke ? NO_CARRY : wallet.carry;
}

export const tableCarryOf = (phase: Phase, carry: number, wallet: Wallet): number =>
  WAITING_PHASES.has(phase) ? nextCarryOfWallet(wallet) : carry;

export const carryLabelOf = (carry: number): string => `${PPUK_COPY.carry} ${PPUK_COPY.times}${carry}`;

const carrySentence = (lead: string, carry: number): string =>
  isCarried(carry) ? `${lead} ${carry}${PPUK_COPY.carryTail}` : '';

export const carryNowLine = (carry: number): string => carrySentence(PPUK_COPY.carryNow, carry);

export const carryNextLine = (carry: number): string => carrySentence(PPUK_COPY.carryNext, carry);

export const tableCarryLine = (phase: Phase, carry: number): string =>
  phase === PHASE.OVER ? carryNextLine(carry) : carryNowLine(carry);
