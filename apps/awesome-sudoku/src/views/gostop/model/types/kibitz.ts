import type { KIBITZ_KIND } from '@views/gostop/config/kibitz';
import type { RIVAL_ID } from '@views/gostop/config/story';
import type { Mood, ShownBubble } from '@views/gostop/model/types/rival';

export type KibitzKind = (typeof KIBITZ_KIND)[keyof typeof KIBITZ_KIND];
export type CompanionId = typeof RIVAL_ID.CHICK | typeof RIVAL_ID.RACCOON | typeof RIVAL_ID.FOX | typeof RIVAL_ID.BEAR;

export interface KibitzTally {
  gameId: string | null;
  count: number;
  lastDeck: number | null;
}

export interface Kibitz {
  speaker: CompanionId;
  mood: Mood;
  line: string;
}

export interface ShownKibitz extends Kibitz {
  id: number;
}

export interface TableTalk {
  bubble: ShownBubble | null;
  kibitz: ShownKibitz | null;
  tally: KibitzTally;
}
