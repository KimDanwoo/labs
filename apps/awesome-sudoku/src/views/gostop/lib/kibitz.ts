import type { CSSProperties } from 'react';

import { COMPANION_COPY } from '@views/gostop/config/copy';
import {
  COMPANIONS,
  KIBITZ_DRAW_GAP,
  KIBITZ_LINES,
  KIBITZ_MOOD,
  KIBITZ_PER_GAME,
  KIBITZ_REACTION,
} from '@views/gostop/config/kibitz';
import { RIVAL_NAMES, STAGES } from '@views/gostop/config/story';
import type { CompanionId, Kibitz, KibitzTally, TableTalk } from '@views/gostop/model/types/kibitz';
import type { BubbleCue, Reaction } from '@views/gostop/model/types/rival';
import type { RivalId } from '@views/gostop/model/types/story';

export const freshTally = (gameId: string | null): KibitzTally => ({ gameId, count: 0, lastDeck: null });

export const tallyFor = (tally: KibitzTally, gameId: string | null): KibitzTally =>
  tally.gameId === gameId ? tally : freshTally(gameId);

const isCompanion = (rival: RivalId): rival is CompanionId => COMPANIONS.some((companion) => companion === rival);

export function companionsOf(stage: number | null): CompanionId[] {
  if (stage === null) return [];
  return STAGES.slice(0, stage)
    .map(({ rival }) => rival)
    .filter(isCompanion);
}

interface KibitzInput {
  companions: readonly CompanionId[];
  reaction: Reaction;
  deck: number;
  tally: KibitzTally;
}

function isTooSoon({ deck, tally }: KibitzInput): boolean {
  const isSpent = tally.count >= KIBITZ_PER_GAME;
  const isRecent = tally.lastDeck !== null && tally.lastDeck - deck < KIBITZ_DRAW_GAP;
  return isSpent || isRecent;
}

export function kibitzOf(input: KibitzInput): Kibitz | null {
  const kind = KIBITZ_REACTION[input.reaction];
  if (kind === undefined) return null;
  const { companions, deck, tally } = input;
  const shouldHold = companions.length === 0 || isTooSoon(input);
  if (shouldHold) return null;
  const speaker = companions[(deck + tally.count) % companions.length];
  if (!speaker) return null;
  const lines = KIBITZ_LINES[speaker][kind];
  const line = lines[deck % lines.length];
  return line ? { speaker, mood: KIBITZ_MOOD[kind], line } : null;
}

export const tallyAfter = (tally: KibitzTally, deck: number): KibitzTally => ({
  ...tally,
  count: tally.count + 1,
  lastDeck: deck,
});

export const companionsLabelOf = (companions: readonly CompanionId[]): string =>
  `${COMPANION_COPY.label}${companions.map((companion) => RIVAL_NAMES[companion]).join(COMPANION_COPY.join)}`;

export const seatsStyleOf = (seats: number): CSSProperties => ({ '--seats': seats }) as CSSProperties;

export const seatStyleOf = (seat: number, seats: number): CSSProperties =>
  ({ ...seatsStyleOf(seats), '--seat': seat }) as CSSProperties;

export const quietTalk = (gameId: string | null): TableTalk => ({
  bubble: null,
  kibitz: null,
  tally: freshTally(gameId),
});

interface TalkSeat {
  companions: readonly CompanionId[];
  deck: number;
  gameId: string | null;
}

export function talkAfterCue(talk: TableTalk, cue: BubbleCue, { companions, deck, gameId }: TalkSeat): TableTalk {
  const tally = tallyFor(talk.tally, gameId);
  const said = kibitzOf({ companions, reaction: cue.reaction, deck, tally });
  if (said) return { ...talk, kibitz: { ...said, id: (talk.kibitz?.id ?? 0) + 1 }, tally: tallyAfter(tally, deck) };
  if (talk.bubble?.line === cue.line) return { ...talk, tally };
  return { ...talk, bubble: { id: (talk.bubble?.id ?? 0) + 1, mood: cue.mood, line: cue.line }, tally };
}
