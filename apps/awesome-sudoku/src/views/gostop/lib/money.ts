import { SIDE } from '@views/gostop/config/game';
import { DAILY_BONUS, DEFAULT_STAKE, MONEY_LIMIT, RELIEF_MONEY, RIVAL_MONEY, STAKES } from '@views/gostop/config/money';
import { CARRY_STEPS, DRAW_CARRY_MULTIPLIER, MAX_CARRY, NO_CARRY } from '@views/gostop/config/score';
import { rivalOf } from '@views/gostop/lib/cards';
import { isPlainObject } from '@views/gostop/lib/storage';
import type { GameResult, Side } from '@views/gostop/model/types/gostop';
import type { Settlement, Wallet } from '@views/gostop/model/types/money';

export const INITIAL_WALLET: Wallet = {
  stake: DEFAULT_STAKE,
  money: { [SIDE.ME]: 0, [SIDE.COMPUTER]: RIVAL_MONEY },
  bestMoney: 0,
  biggestWin: 0,
  refills: 0,
  lastGameId: null,
  lastBonusDate: null,
  lastSettlement: null,
  carry: NO_CARRY,
};

const SIDES: readonly Side[] = [SIDE.ME, SIDE.COMPUTER];
const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;
const DATE_PART_WIDTH = 2;

const isAmount = (value: unknown): value is number =>
  Number.isSafeInteger(value) && Number(value) >= 0 && Number(value) <= MONEY_LIMIT;
const capped = (amount: number): number => Math.min(amount, MONEY_LIMIT);
const isStake = (value: unknown): value is number => STAKES.some((stake) => stake === value);
const isSide = (value: unknown): value is Side => SIDES.some((side) => side === value);
const isGameId = (value: unknown): value is string | null => value === null || typeof value === 'string';
const isDateKey = (value: unknown): value is string => typeof value === 'string' && DATE_KEY.test(value);
const isCarry = (value: unknown): value is number => CARRY_STEPS.some((step) => step === value);
const isBonusDate = (value: unknown): value is string | null => value === null || isDateKey(value);

function parseMoney(raw: unknown): Record<Side, number> | null {
  if (!isPlainObject(raw)) return null;
  const { me, computer } = raw;
  const isValid = isAmount(me) && isAmount(computer);
  return isValid ? { [SIDE.ME]: me, [SIDE.COMPUTER]: computer } : null;
}

function parseSettlement(raw: unknown): Settlement | null {
  if (!isPlainObject(raw)) return null;
  const { winner, points, stake, amount, isAllIn } = raw;
  const hasWinner = winner === null || isSide(winner);
  const hasAmounts = isAmount(points) && isAmount(stake) && isAmount(amount);
  const isValid = hasWinner && hasAmounts && typeof isAllIn === 'boolean';
  return isValid ? { winner, points, stake, amount, isAllIn } : null;
}

export function parseWallet(raw: unknown): Wallet {
  if (!isPlainObject(raw)) return INITIAL_WALLET;
  const money = parseMoney(raw.money);
  const { bestMoney, biggestWin, refills, lastGameId, lastBonusDate } = raw;
  const hasCounts = isAmount(bestMoney) && isAmount(biggestWin) && isAmount(refills);
  const hasMarks = isGameId(lastGameId) && isBonusDate(lastBonusDate);
  const isValid = money !== null && hasCounts && hasMarks;
  if (!isValid) return INITIAL_WALLET;
  return {
    stake: isStake(raw.stake) ? raw.stake : DEFAULT_STAKE,
    money,
    bestMoney,
    biggestWin,
    refills,
    lastGameId,
    lastBonusDate,
    lastSettlement: parseSettlement(raw.lastSettlement),
    carry: isCarry(raw.carry) ? raw.carry : NO_CARRY,
  };
}

export function wonPointsOf({ winner, points }: GameResult): number {
  if (winner === null) return 0;
  return winner === SIDE.ME ? points : -points;
}

export const netPointsOf = (result: GameResult): number =>
  wonPointsOf(result) + result.bonus[SIDE.ME] - result.bonus[SIDE.COMPUTER];

export function settlementOf(wallet: Wallet, result: GameResult, stake: number = wallet.stake): Settlement {
  const net = netPointsOf(result);
  if (net === 0) return { winner: null, points: 0, stake, amount: 0, isAllIn: false };
  const winner = net > 0 ? SIDE.ME : SIDE.COMPUTER;
  const points = Math.abs(net);
  const loserMoney = wallet.money[rivalOf(winner)];
  const amount = Math.min(points * stake, loserMoney);
  return { winner, points, stake, amount, isAllIn: amount === loserMoney };
}

export const nextCarryOf = (result: GameResult): number =>
  result.winner === null ? Math.min(result.carry * DRAW_CARRY_MULTIPLIER, MAX_CARRY) : NO_CARRY;

function transfer(money: Record<Side, number>, { winner, amount }: Settlement): Record<Side, number> {
  if (winner === null) return money;
  const loser = rivalOf(winner);
  return { ...money, [winner]: capped(money[winner] + amount), [loser]: money[loser] - amount };
}

export function settleGame(wallet: Wallet, gameId: string, result: GameResult, stake: number = wallet.stake): Wallet {
  if (wallet.lastGameId === gameId) return wallet;
  const settlement = settlementOf(wallet, result, stake);
  const money = transfer(wallet.money, settlement);
  const myWin = settlement.winner === SIDE.ME ? settlement.amount : 0;
  return {
    ...wallet,
    money,
    bestMoney: Math.max(wallet.bestMoney, money[SIDE.ME]),
    biggestWin: Math.max(wallet.biggestWin, myWin),
    lastGameId: gameId,
    lastSettlement: settlement,
    carry: nextCarryOf(result),
  };
}

export function withStake(wallet: Wallet, stake: number): Wallet {
  if (!isStake(stake)) return wallet;
  return stake === wallet.stake ? wallet : { ...wallet, stake };
}

export function readyWallet(wallet: Wallet): Wallet {
  const isMineEmpty = wallet.money[SIDE.ME] === 0;
  const isRivalEmpty = wallet.money[SIDE.COMPUTER] === 0;
  const isBroke = isMineEmpty || isRivalEmpty;
  if (!isBroke) return wallet;
  return {
    ...wallet,
    money: {
      [SIDE.ME]: isMineEmpty ? RELIEF_MONEY : wallet.money[SIDE.ME],
      [SIDE.COMPUTER]: isRivalEmpty ? RIVAL_MONEY : wallet.money[SIDE.COMPUTER],
    },
    refills: wallet.refills + (isMineEmpty ? 1 : 0),
    carry: NO_CARRY,
  };
}

const padded = (value: number): string => String(value).padStart(DATE_PART_WIDTH, '0');

export const dateKeyOf = (date: Date): string =>
  `${date.getFullYear()}-${padded(date.getMonth() + 1)}-${padded(date.getDate())}`;

export function canClaimDaily(wallet: Wallet, today: string): boolean {
  if (!isDateKey(today)) return false;
  return wallet.lastBonusDate === null || today > wallet.lastBonusDate;
}

export function claimDaily(wallet: Wallet, today: string): Wallet {
  if (!canClaimDaily(wallet, today)) return wallet;
  const mine = capped(wallet.money[SIDE.ME] + DAILY_BONUS);
  return {
    ...wallet,
    money: { ...wallet.money, [SIDE.ME]: mine },
    bestMoney: Math.max(wallet.bestMoney, mine),
    lastBonusDate: today,
  };
}
