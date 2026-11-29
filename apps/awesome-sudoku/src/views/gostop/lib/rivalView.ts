import { RIVAL_COPY } from '@views/gostop/config/copy';
import { MOOD_LABEL, RIVAL_IMAGE } from '@views/gostop/config/rival';
import type { GameState } from '@views/gostop/model/types/gostop';
import type { BubbleCue, Mood, RivalReaction, ShownBubble } from '@views/gostop/model/types/rival';
import type { RivalId } from '@views/gostop/model/types/story';

export const rivalImageSrc = (rival: RivalId, mood: Mood): string =>
  `${RIVAL_IMAGE.folder}${rival}/${mood}${RIVAL_IMAGE.extension}`;

export const rivalAlt = (name: string, mood: Mood): string => `${name}${RIVAL_COPY.moodJoin}${MOOD_LABEL[mood]}`;

export function bubbleCueOf(game: GameState, rival: RivalReaction): BubbleCue | null {
  if (rival.line === null) return null;
  return { game, reaction: rival.reaction, mood: rival.mood, line: rival.line };
}

export function isNewCue(cue: BubbleCue | null, last: BubbleCue | null): cue is BubbleCue {
  if (cue === null) return false;
  if (last === null) return true;
  return cue.game !== last.game || cue.reaction !== last.reaction;
}

export const isEcho = (cue: BubbleCue, shown: ShownBubble | null): boolean => shown?.line === cue.line;
