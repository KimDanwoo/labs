import type { CardSpec, HwatuCard } from '@views/gostop/model/types/gostop';

export const CARD_KIND = {
  GWANG: 'gwang',
  YEOL: 'yeol',
  TTI: 'tti',
  PI: 'pi',
} as const;

export const RIBBON = {
  HONG: 'hong',
  CHEONG: 'cheong',
  CHO: 'cho',
  PLAIN: 'plain',
} as const;

export const MONTH_COUNT = 12;
export const CARDS_PER_MONTH = 4;

const GWANG: CardSpec = { kind: CARD_KIND.GWANG };
const RAIN_GWANG: CardSpec = { kind: CARD_KIND.GWANG, isRainGwang: true };
const YEOL: CardSpec = { kind: CARD_KIND.YEOL };
const GODORI: CardSpec = { kind: CARD_KIND.YEOL, isGodori: true };
const PI: CardSpec = { kind: CARD_KIND.PI, piValue: 1 };
const SSANG_PI: CardSpec = { kind: CARD_KIND.PI, piValue: 2 };
const HONG_DAN: CardSpec = { kind: CARD_KIND.TTI, ribbon: RIBBON.HONG };
const CHEONG_DAN: CardSpec = { kind: CARD_KIND.TTI, ribbon: RIBBON.CHEONG };
const CHO_DAN: CardSpec = { kind: CARD_KIND.TTI, ribbon: RIBBON.CHO };
const PLAIN_TTI: CardSpec = { kind: CARD_KIND.TTI, ribbon: RIBBON.PLAIN };

const MONTH_SPECS: readonly (readonly CardSpec[])[] = [
  [GWANG, HONG_DAN, PI, PI],
  [GODORI, HONG_DAN, PI, PI],
  [GWANG, HONG_DAN, PI, PI],
  [GODORI, CHO_DAN, PI, PI],
  [YEOL, CHO_DAN, PI, PI],
  [YEOL, CHEONG_DAN, PI, PI],
  [YEOL, CHO_DAN, PI, PI],
  [GWANG, GODORI, PI, PI],
  [YEOL, CHEONG_DAN, PI, PI],
  [YEOL, CHEONG_DAN, PI, PI],
  [GWANG, SSANG_PI, PI, PI],
  [RAIN_GWANG, YEOL, PLAIN_TTI, SSANG_PI],
];

export const CARDS: readonly HwatuCard[] = MONTH_SPECS.flatMap((specs, monthIndex) =>
  specs.map((spec, slot) => ({
    id: monthIndex * CARDS_PER_MONTH + slot,
    month: monthIndex + 1,
    kind: spec.kind,
    ribbon: spec.ribbon ?? null,
    piValue: spec.piValue ?? 0,
    isGodori: spec.isGodori ?? false,
    isRainGwang: spec.isRainGwang ?? false,
  })),
);

export const DECK_SIZE = MONTH_COUNT * CARDS_PER_MONTH;

const GUKJIN_MONTH = 9;

export const GUKJIN_ID = (GUKJIN_MONTH - 1) * CARDS_PER_MONTH;
export const GUKJIN_PI_ID = DECK_SIZE;

export const GUKJIN_PI_CARD: HwatuCard = {
  id: GUKJIN_PI_ID,
  month: GUKJIN_MONTH,
  kind: CARD_KIND.PI,
  ribbon: null,
  piValue: SSANG_PI.piValue ?? 0,
  isGodori: false,
  isRainGwang: false,
};

export const BONUS_MONTH = 0;

const BONUS_PI_VALUES = [SSANG_PI.piValue ?? 0, SSANG_PI.piValue ?? 0, (SSANG_PI.piValue ?? 0) + 1] as const;
const FIRST_BONUS_ID = GUKJIN_PI_ID + 1;

export const BONUS_CARDS: readonly HwatuCard[] = BONUS_PI_VALUES.map((piValue, index) => ({
  id: FIRST_BONUS_ID + index,
  month: BONUS_MONTH,
  kind: CARD_KIND.PI,
  ribbon: null,
  piValue,
  isGodori: false,
  isRainGwang: false,
}));

export const FULL_DECK_IDS: readonly number[] = [...CARDS, ...BONUS_CARDS].map((card) => card.id);
export const FULL_DECK_SIZE = FULL_DECK_IDS.length;
