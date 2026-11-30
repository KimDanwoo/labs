import { EVENT_LABEL, EVENT_NOTE } from '@views/gostop/config/copy';
import { TURN_EVENT } from '@views/gostop/config/game';
import { CUT_IN_POWER, EVENT_POWER, EVENT_RANK, EVENT_RANK_LAST, SUPERSEDED_BY } from '@views/gostop/config/playback';
import { cutInPower } from '@views/gostop/lib/cutIn';
import type { TurnEvent } from '@views/gostop/model/types/gostop';

const REWARDED_PPUK: ReadonlySet<TurnEvent> = new Set([
  TURN_EVENT.FIRST_PPUK,
  TURN_EVENT.CHAIN_PPUK,
  TURN_EVENT.THREE_PPUK,
]);

const NO_RANK = EVENT_RANK.length;

const rankOf = (event: TurnEvent): number => {
  const rank = EVENT_RANK.indexOf(event);
  if (rank >= 0) return rank;
  const lastRank = EVENT_RANK_LAST.indexOf(event);
  return lastRank < 0 ? NO_RANK : NO_RANK + 1 + lastRank;
};

const isSuperseded = (event: TurnEvent, events: readonly TurnEvent[]): boolean =>
  (SUPERSEDED_BY[event] ?? []).some((top) => events.includes(top));

export function shownEventsOf(events: readonly TurnEvent[]): TurnEvent[] {
  const unique = [...new Set(events)];
  return unique.filter((event) => !isSuperseded(event, unique)).sort((a, b) => rankOf(a) - rankOf(b));
}

export const eventPowerOf = (events: readonly TurnEvent[]): number =>
  Math.max(cutInPower(events.length), ...events.map((event) => EVENT_POWER[event] ?? CUT_IN_POWER.min));

export const eventLineOf = (events: readonly TurnEvent[]): string =>
  shownEventsOf(events)
    .map((event) => [`${EVENT_LABEL[event]}!`, EVENT_NOTE[event] ?? ''].filter(Boolean).join(' '))
    .join(' ');

export const isRewardedPpuk = (events: readonly TurnEvent[]): boolean =>
  events.some((event) => REWARDED_PPUK.has(event));
