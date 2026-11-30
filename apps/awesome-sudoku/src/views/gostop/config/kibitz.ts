import { MOOD, REACTION } from '@views/gostop/config/rival';
import { RIVAL_ID } from '@views/gostop/config/story';
import type { CompanionId, KibitzKind } from '@views/gostop/model/types/kibitz';
import type { Mood, Reaction } from '@views/gostop/model/types/rival';

export const KIBITZ_KIND = {
  GOOD: 'good',
  BAD: 'bad',
  GO: 'go',
} as const;

export const COMPANIONS: readonly CompanionId[] = [RIVAL_ID.CHICK, RIVAL_ID.RACCOON, RIVAL_ID.FOX, RIVAL_ID.BEAR];

export const KIBITZ_LINES: Record<CompanionId, Record<KibitzKind, readonly string[]>> = {
  [RIVAL_ID.CHICK]: {
    [KIBITZ_KIND.GOOD]: ['삐약! 먹었다!', '선배님 최고!'],
    [KIBITZ_KIND.BAD]: ['괜찮아요, 선배님!'],
    [KIBITZ_KIND.GO]: ['고 가요, 고!'],
  },
  [RIVAL_ID.RACCOON]: {
    [KIBITZ_KIND.GOOD]: ['계획대로네요', '일정 당깁시다'],
    [KIBITZ_KIND.BAD]: ['그건 스펙 밖인데'],
    [KIBITZ_KIND.GO]: ['범위 늘립시다'],
  },
  [RIVAL_ID.FOX]: {
    [KIBITZ_KIND.GOOD]: ['구멍 찾았어요', '재현됐네요'],
    [KIBITZ_KIND.BAD]: ['기록해 둘게요'],
    [KIBITZ_KIND.GO]: ['근거는 충분해요'],
  },
  [RIVAL_ID.BEAR]: {
    [KIBITZ_KIND.GOOD]: ['허허, 좋구먼', '한 방일세'],
    [KIBITZ_KIND.BAD]: ['길게 보게'],
    [KIBITZ_KIND.GO]: ['가게, 책임은 내가'],
  },
};

export const KIBITZ_REACTION: Partial<Record<Reaction, KibitzKind>> = {
  [REACTION.MY_EVENT]: KIBITZ_KIND.GOOD,
  [REACTION.MY_DOUBLE]: KIBITZ_KIND.GOOD,
  [REACTION.MY_BONUS]: KIBITZ_KIND.GOOD,
  [REACTION.ROBBED]: KIBITZ_KIND.GOOD,
  [REACTION.MY_GO]: KIBITZ_KIND.GO,
  [REACTION.MY_BLUNDER]: KIBITZ_KIND.BAD,
  [REACTION.RIVAL_GO]: KIBITZ_KIND.BAD,
};

export const KIBITZ_PER_GAME = 3;
export const KIBITZ_DRAW_GAP = 4;

export const KIBITZ_MOOD: Record<KibitzKind, Mood> = {
  [KIBITZ_KIND.GOOD]: MOOD.HAPPY,
  [KIBITZ_KIND.BAD]: MOOD.SHOCKED,
  [KIBITZ_KIND.GO]: MOOD.GLOAT,
};
