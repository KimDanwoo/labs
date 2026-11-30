import { CARD_KIND, RIBBON } from '@views/gostop/config/cards';
import { BONUS_LABEL, MARK_LABEL } from '@views/gostop/config/copy';
import { PHASE, SIDE } from '@views/gostop/config/game';
import { cardOf, isBonus, monthOf } from '@views/gostop/lib/cards';
import { countPi } from '@views/gostop/lib/score';
import type { CardKind, GameResult, HwatuCard, Phase, ScoreBreakdown, Side } from '@views/gostop/model/types/gostop';
import type { CardMark, GameStatus, HandCardState, Outcome } from '@views/gostop/model/types/view';

const RIBBON_MARK: Record<string, CardMark> = {
  [RIBBON.HONG]: 'hong',
  [RIBBON.CHEONG]: 'cheong',
  [RIBBON.CHO]: 'cho',
  [RIBBON.PLAIN]: 'plain',
};

function markOfCard(card: HwatuCard): CardMark {
  if (card.isRainGwang) return 'rainGwang';
  if (card.kind === CARD_KIND.GWANG) return 'gwang';
  if (card.isGodori) return 'godori';
  if (card.kind === CARD_KIND.YEOL) return 'yeol';
  if (card.ribbon) return RIBBON_MARK[card.ribbon] ?? 'plain';
  return card.piValue > 1 ? 'ssangPi' : 'pi';
}

export const cardMarkOf = (id: number): CardMark => markOfCard(cardOf(id));

const SSANG_PI_VALUE = 2;

const bonusLabel = (id: number): string =>
  `${BONUS_LABEL.prefix} ${cardOf(id).piValue > SSANG_PI_VALUE ? BONUS_LABEL.threePi : BONUS_LABEL.ssangPi}`;

export const cardLabel = (id: number): string =>
  isBonus(id) ? bonusLabel(id) : `${monthOf(id)}월 ${MARK_LABEL[cardMarkOf(id)]}`;

export const sortByMonth = (ids: readonly number[]): number[] => [...ids].sort((a, b) => a - b);

export function capturedByKind(captured: readonly number[]): Record<CardKind, number[]> {
  const groups: Record<CardKind, number[]> = {
    [CARD_KIND.GWANG]: [],
    [CARD_KIND.YEOL]: [],
    [CARD_KIND.TTI]: [],
    [CARD_KIND.PI]: [],
  };
  sortByMonth(captured).forEach((id) => groups[cardOf(id).kind].push(id));
  return groups;
}

export const kindCount = (kind: CardKind, ids: readonly number[]): number =>
  kind === CARD_KIND.PI ? countPi(ids) : ids.length;

const KIND_POINTS: Record<CardKind, (score: ScoreBreakdown) => number> = {
  [CARD_KIND.GWANG]: (score) => score.gwang,
  [CARD_KIND.YEOL]: (score) => score.yeol + score.godori,
  [CARD_KIND.TTI]: (score) => score.tti + score.dan,
  [CARD_KIND.PI]: (score) => score.pi,
};

export const kindPoints = (kind: CardKind, score: ScoreBreakdown): number => KIND_POINTS[kind](score);

const PHASE_STATUS: Partial<Record<Phase, GameStatus>> = {
  [PHASE.READY]: 'ready',
  [PHASE.OVER]: 'over',
};

const MY_PHASE_STATUS: Partial<Record<Phase, GameStatus>> = {
  [PHASE.PLAY]: 'myTurn',
  [PHASE.CHOOSE]: 'choosing',
  [PHASE.DECIDE]: 'deciding',
  [PHASE.CHONGTONG]: 'chongtong',
};

export function gameStatus(phase: Phase, turn: Side): GameStatus {
  const fixed = PHASE_STATUS[phase];
  if (fixed) return fixed;
  if (turn === SIDE.COMPUTER) return 'rivalTurn';
  return MY_PHASE_STATUS[phase] ?? 'rivalTurn';
}

export function outcomeOf(result: GameResult | null): Outcome {
  if (!result?.winner) return 'draw';
  return result.winner === SIDE.ME ? 'win' : 'lose';
}

export function handCardState(isMyTurn: boolean, isMatch: boolean, isBonusCard = false): HandCardState {
  if (!isMyTurn) return 'waiting';
  if (isBonusCard) return 'bonus';
  return isMatch ? 'match' : 'open';
}

export const hasBonusIn = (ids: readonly number[]): boolean => ids.some(isBonus);

export function bonusCueKeyOf(isMyTurn: boolean, hand: readonly number[]): string | null {
  const bonus = hand.filter(isBonus);
  const isShown = isMyTurn && bonus.length > 0;
  return isShown ? bonus.join() : null;
}
