export const MOOD = {
  IDLE: 'idle',
  HAPPY: 'happy',
  SHOCKED: 'shocked',
  ANGRY: 'angry',
  GLOAT: 'gloat',
} as const;

export const REACTION = {
  QUIET: 'quiet',
  RIVAL_EVENT: 'rivalEvent',
  MY_EVENT: 'myEvent',
  RIVAL_DOUBLE: 'rivalDouble',
  MY_DOUBLE: 'myDouble',
  RIVAL_BLUNDER: 'rivalBlunder',
  MY_BLUNDER: 'myBlunder',
  ROBBED: 'robbed',
  RIVAL_BONUS: 'rivalBonus',
  MY_BONUS: 'myBonus',
  RIVAL_GO: 'rivalGo',
  MY_GO: 'myGo',
  MY_DECIDING: 'myDeciding',
  RIVAL_WON: 'rivalWon',
  RIVAL_LOST: 'rivalLost',
  RIVAL_CHONGTONG: 'rivalChongtong',
  MY_CHONGTONG: 'myChongtong',
  DRAW: 'draw',
} as const;

type MoodName = (typeof MOOD)[keyof typeof MOOD];
type ReactionName = (typeof REACTION)[keyof typeof REACTION];

export const REACTION_MOOD: Record<ReactionName, MoodName> = {
  [REACTION.QUIET]: MOOD.IDLE,
  [REACTION.RIVAL_EVENT]: MOOD.HAPPY,
  [REACTION.MY_EVENT]: MOOD.SHOCKED,
  [REACTION.RIVAL_DOUBLE]: MOOD.HAPPY,
  [REACTION.MY_DOUBLE]: MOOD.ANGRY,
  [REACTION.RIVAL_BLUNDER]: MOOD.SHOCKED,
  [REACTION.MY_BLUNDER]: MOOD.HAPPY,
  [REACTION.ROBBED]: MOOD.ANGRY,
  [REACTION.RIVAL_BONUS]: MOOD.HAPPY,
  [REACTION.MY_BONUS]: MOOD.SHOCKED,
  [REACTION.RIVAL_GO]: MOOD.GLOAT,
  [REACTION.MY_GO]: MOOD.ANGRY,
  [REACTION.MY_DECIDING]: MOOD.SHOCKED,
  [REACTION.RIVAL_WON]: MOOD.GLOAT,
  [REACTION.RIVAL_LOST]: MOOD.ANGRY,
  [REACTION.RIVAL_CHONGTONG]: MOOD.GLOAT,
  [REACTION.MY_CHONGTONG]: MOOD.SHOCKED,
  [REACTION.DRAW]: MOOD.IDLE,
};

export const MOOD_LABEL: Record<MoodName, string> = {
  [MOOD.IDLE]: '느긋한 표정',
  [MOOD.HAPPY]: '웃는 표정',
  [MOOD.SHOCKED]: '놀란 표정',
  [MOOD.ANGRY]: '화난 표정',
  [MOOD.GLOAT]: '의기양양한 표정',
};

export const MOODS: readonly MoodName[] = Object.values(MOOD);

export const RIVAL_IMAGE = {
  folder: '/rival/',
  extension: '.webp',
  sizes: '(min-width: 1024px) 99px, 69px',
  faceSizes: '66px',
  portraitSizes: '240px',
} as const;

export const BUBBLE_MS = 2500;
export const BUBBLE_OUT_MS = 220;
export const BUBBLE_TIMING = { animationDelay: `0ms, ${BUBBLE_MS - BUBBLE_OUT_MS}ms` } as const;

export const MOOD_HOP = {
  durationMs: 280,
  easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  frames: [
    { transform: 'translateY(0) scale(1)' },
    { transform: 'translateY(-5px) scale(1.1)', offset: 0.4 },
    { transform: 'translateY(0) scale(0.97)', offset: 0.75 },
    { transform: 'translateY(0) scale(1)' },
  ],
} as const;
