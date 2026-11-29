import { GOSTOP_COPY, HAND_COPY, SHAKE_COPY } from '@views/gostop/config/copy';
import { SIDE } from '@views/gostop/config/game';
import { SHAKE_MULTIPLIER } from '@views/gostop/config/score';
import type { PlaybackStep, ShownLead } from '@views/gostop/model/types/playback';

export interface ShakeTag {
  times: number;
  label: string;
}

export const shakeTimesOf = (count: number): number => SHAKE_MULTIPLIER ** count;

export const shakeTagOf = (count: number): ShakeTag | null =>
  count > 0
    ? { times: shakeTimesOf(count), label: `${SHAKE_COPY.label} ${SHAKE_COPY.times}${shakeTimesOf(count)}` }
    : null;

export const shakeReasonOf = (months: readonly number[]): string =>
  `${months.map((month) => `${month}${SHAKE_COPY.monthUnit}`).join(SHAKE_COPY.monthJoin)} ${SHAKE_COPY.shook}`;

export const passLabelOf = (count: number): string =>
  `${HAND_COPY.passAction}, ${count}${GOSTOP_COPY.cardUnit} ${HAND_COPY.passLeft}`;

export const isShownMine = (shown: ShownLead | null, id: number): boolean =>
  shown !== null && shown.side === SIDE.ME && shown.cards.includes(id);

export const shownLeadOf = (step: PlaybackStep | null): ShownLead | null => step?.shown ?? null;
