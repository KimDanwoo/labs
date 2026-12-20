import { BONUS_COPY, GOSTOP_COPY, MONEY_COPY, STORY_COPY } from '@views/gostop/config/copy';
import { PHASE, SIDE } from '@views/gostop/config/game';
import { JOSA } from '@views/gostop/config/josa';
import { RIVAL_NAMES, STAGES, STORY_RELIEF_POINTS } from '@views/gostop/config/story';
import { withJosa } from '@views/gostop/lib/josa';
import { claimDaily, dateKeyOf, settleGame, settlementOf } from '@views/gostop/lib/money';
import { tipMoneyOf } from '@views/gostop/lib/story';
import type { RivalCopy, TableVoice } from '@views/gostop/model/types/copy';
import type { Bak, GameResult, Phase, Side } from '@views/gostop/model/types/gostop';
import type { Settlement, Wallet } from '@views/gostop/model/types/money';
import type { Stage, StageClear, TableSetup } from '@views/gostop/model/types/story';
import type { MoneyFlow } from '@views/gostop/model/types/view';

export type AllInMood = 'jackpot' | 'broke' | 'none';

export interface FinishedGame {
  gameId: string;
  result: GameResult;
}

export interface SettlementLine {
  flow: MoneyFlow;
  formula: string;
  isCapped: boolean;
}

export interface StopPayout {
  points: number;
  amount: number;
  isCapped: boolean;
  baks: readonly Bak[];
}

export interface DailyBonus {
  date: string;
  amount: number;
}

export interface AllInNote {
  mood: Exclude<AllInMood, 'none'>;
  badge: string;
  headline: string;
  note: string;
}

export interface BonusClaim {
  wallet: Wallet;
  bonus: DailyBonus | null;
}

const MONEY_FORMAT = new Intl.NumberFormat('ko-KR');

const FLOW_SIGN: Record<MoneyFlow, string> = { gain: MONEY_COPY.plus, loss: MONEY_COPY.minus, even: '' };
const FLOW_VERB: Record<MoneyFlow, string> = { gain: MONEY_COPY.gained, loss: MONEY_COPY.lost, even: '' };

export const formatAmount = (amount: number): string => MONEY_FORMAT.format(amount);

export const formatMoney = (amount: number): string => `${formatAmount(amount)}${MONEY_COPY.unit}`;

export function flowOf(settlement: Settlement, side: Side = SIDE.ME): MoneyFlow {
  const isEven = settlement.winner === null || settlement.amount === 0;
  if (isEven) return 'even';
  return settlement.winner === side ? 'gain' : 'loss';
}

export const purseNameOf = (side: Side, rival: RivalCopy): string => (side === SIDE.ME ? MONEY_COPY.me : rival.name);

export const purseLabelOf = (side: Side, rival: RivalCopy): string =>
  side === SIDE.ME ? MONEY_COPY.myPurse : rival.purse;

export const signedMoney = (amount: number, flow: MoneyFlow): string => `${FLOW_SIGN[flow]}${formatMoney(amount)}`;

export function sideDelta(settlement: Settlement | null, side: Side): string {
  if (!settlement) return '';
  const flow = flowOf(settlement, side);
  return flow === 'even' ? '' : signedMoney(settlement.amount, flow);
}

export function settlementLine(settlement: Settlement): SettlementLine {
  const { points, stake, amount } = settlement;
  const full = points * stake;
  return {
    flow: flowOf(settlement),
    formula: `${points}${GOSTOP_COPY.points} ${MONEY_COPY.times} ${formatMoney(stake)} ${MONEY_COPY.equals} ${formatMoney(full)}`,
    isCapped: amount < full,
  };
}

function cappedText(flow: MoneyFlow, rival: RivalCopy): string {
  const notes: Record<MoneyFlow, string> = { gain: rival.cappedGain, loss: MONEY_COPY.cappedLoss, even: '' };
  return notes[flow];
}

export const cappedNote = (line: SettlementLine, amount: number, rival: RivalCopy): string =>
  line.isCapped ? `${cappedText(line.flow, rival)} (${formatMoney(amount)})` : '';

export function stopPayout(wallet: Wallet, result: GameResult): StopPayout {
  const { points, amount } = settlementOf(wallet, result);
  return { points, amount, isCapped: amount < points * wallet.stake, baks: result.baks };
}

export function allInMoodOf(settlement: Settlement | null): AllInMood {
  if (!settlement?.isAllIn) return 'none';
  return settlement.winner === SIDE.ME ? 'jackpot' : 'broke';
}

export const reliefNote = (amount: number): string =>
  `${STORY_COPY.reliefPrefix} ${withJosa(formatMoney(amount), JOSA.OBJECT)} ${STORY_COPY.reliefTail}`;

function clearNote(rival: RivalCopy, clear: StageClear): string {
  const next =
    clear.next === null
      ? STORY_COPY.allCleared
      : `${STORY_COPY.nextPrefix} ${withJosa(RIVAL_NAMES[clear.next], JOSA.COPULA)}.`;
  return `${rival.clearTitle} ${next}`;
}

function jackpotNote({ rival, stageClear }: TableVoice): AllInNote {
  if (stageClear) {
    return {
      mood: 'jackpot',
      badge: STORY_COPY.clearBadge,
      headline: STORY_COPY.clearBadge,
      note: clearNote(rival, stageClear),
    };
  }
  const badge = MONEY_COPY.allInStamp;
  return { mood: 'jackpot', badge, headline: badge, note: `${rival.allInLine} ${rival.refillNote}` };
}

function fallNote(back: Stage): string {
  const tip = withJosa(formatMoney(tipMoneyOf(back)), JOSA.OBJECT);
  return `${RIVAL_NAMES[back.rival]}${STORY_COPY.tipFrom} ${tip} ${STORY_COPY.fallTail}`;
}

function storyBrokeNote(rival: RivalCopy, setup: TableSetup, stage: number): string {
  const back = STAGES[stage - 1];
  if (back) return fallNote(back);
  return `${rival.rematch} ${reliefNote(setup.stake * STORY_RELIEF_POINTS)}`;
}

function brokeNote({ rival, setup }: TableVoice): AllInNote {
  const note = setup.stage === null ? MONEY_COPY.brokeNote : storyBrokeNote(rival, setup, setup.stage);
  return { mood: 'broke', badge: MONEY_COPY.brokeStamp, headline: `${MONEY_COPY.brokeTitle}.`, note };
}

const ALL_IN_NOTE: Record<AllInNote['mood'], (voice: TableVoice) => AllInNote> = {
  jackpot: jackpotNote,
  broke: brokeNote,
};

export function allInNoteOf(settlement: Settlement | null, voice: TableVoice): AllInNote | null {
  const mood = allInMoodOf(settlement);
  return mood === 'none' ? null : ALL_IN_NOTE[mood](voice);
}

export function moneyAnnouncement(
  settlement: Settlement | null,
  money: Record<Side, number>,
  voice: TableVoice,
): string {
  if (!settlement) return '';
  const flow = flowOf(settlement);
  const change = flow === 'even' ? `${MONEY_COPY.noChange}.` : `${formatAmount(settlement.amount)}${FLOW_VERB[flow]}`;
  const balance = `${MONEY_COPY.balance} ${formatMoney(money[SIDE.ME])}, ${voice.rival.purse} ${formatMoney(money[SIDE.COMPUTER])}.`;
  const allIn = allInNoteOf(settlement, voice);
  const allInLine = allIn ? `${allIn.headline} ${allIn.note}` : '';
  return [change, balance, allInLine].filter(Boolean).join(' ');
}

export const bonusAnnouncement = (bonus: DailyBonus | null): string =>
  bonus ? `${BONUS_COPY.announce} ${formatMoney(bonus.amount)}${BONUS_COPY.received}` : '';

export const withMoneyLine = (
  announcement: string,
  settlement: Settlement | null,
  money: Record<Side, number>,
  voice: TableVoice,
): string => [announcement, moneyAnnouncement(settlement, money, voice)].filter(Boolean).join(' ');

export function finishedGameOf(
  phase: Phase,
  result: GameResult | null,
  gameId: string | null,
  isSettled: boolean,
): FinishedGame | null {
  const isOver = isSettled && phase === PHASE.OVER;
  if (!isOver) return null;
  if (!result) return null;
  if (!gameId) return null;
  return { gameId, result };
}

export function walletView(stored: Wallet, finished: FinishedGame | null, stake: number = stored.stake): Wallet {
  const settled = finished ? settleGame(stored, finished.gameId, finished.result, stake) : stored;
  return settled.stake === stake ? settled : { ...settled, stake };
}

export const settlementOfView = (wallet: Wallet, finished: FinishedGame | null): Settlement | null =>
  finished ? wallet.lastSettlement : null;

export const bonusShownAmount = (money: number, bonus: DailyBonus | null, counted: number): number =>
  bonus ? money - bonus.amount + counted : money;

export function claimToday(wallet: Wallet, now: () => Date): BonusClaim {
  const date = dateKeyOf(now());
  const next = claimDaily(wallet, date);
  if (next === wallet) return { wallet, bonus: null };
  return { wallet: next, bonus: { date, amount: next.money[SIDE.ME] - wallet.money[SIDE.ME] } };
}
