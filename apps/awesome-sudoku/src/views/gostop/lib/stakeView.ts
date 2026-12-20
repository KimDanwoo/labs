import { MONEY_COPY, STAKE_COPY } from '@views/gostop/config/copy';
import { SIDE } from '@views/gostop/config/game';
import { WIN_SCORE } from '@views/gostop/config/score';
import { readyWallet } from '@views/gostop/lib/money';
import { formatMoney } from '@views/gostop/lib/moneyView';
import type { Wallet } from '@views/gostop/model/types/money';

const SHORT_UNITS = [
  { size: 10_000, name: STAKE_COPY.man },
  { size: 1_000, name: STAKE_COPY.cheon },
] as const;

export function shortMoney(amount: number): string {
  const unit = SHORT_UNITS.find(({ size }) => amount >= size && amount % size === 0);
  return unit ? `${amount / unit.size}${unit.name}${MONEY_COPY.unit}` : formatMoney(amount);
}

export const winSwing = (stake: number): number => WIN_SCORE * stake;

export function stakeNote(wallet: Wallet, canSetStake: boolean): string {
  if (!canSetStake) return STAKE_COPY.locked;
  const swing = winSwing(wallet.stake);
  const isShort = readyWallet(wallet).money[SIDE.ME] < swing;
  return isShort ? STAKE_COPY.allIn : STAKE_COPY.example(WIN_SCORE, formatMoney(swing));
}

export const stakeNotice = (stake: number): string => STAKE_COPY.notice(formatMoney(stake));
