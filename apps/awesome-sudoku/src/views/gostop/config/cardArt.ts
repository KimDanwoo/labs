import type { MarkCorner } from '@views/gostop/model/types/view';

export const HWATU_ART = {
  dir: '/hwatu/',
  cardPrefix: 'card-',
  monthPrefix: 'month-',
  extension: '.webp',
  digits: 2,
} as const;

export const OWN_ART_IDS: ReadonlySet<number> = new Set([
  0, 1, 4, 5, 8, 9, 12, 13, 16, 17, 20, 21, 24, 25, 28, 29, 30, 32, 33, 36, 37, 40, 41, 44, 45, 46, 47, 49, 50, 51,
]);

export const SHARED_ART: Readonly<Partial<Record<number, number>>> = {
  31: 30,
};

export const MONTH_TAG_CORNER_DEFAULT: MarkCorner = 'topLeft';

export const MONTH_TAG_CORNER: Readonly<Partial<Record<number, MarkCorner>>> = {
  0: 'bottomLeft',
  4: 'bottomLeft',
  20: 'bottomLeft',
  29: 'bottomLeft',
  40: 'bottomLeft',
};

export const RIBBON_TAG_PLACE: Readonly<Partial<Record<number, string>>> = {
  1: 'left-[32%] top-[66%]',
  5: 'left-[32%] top-[48%] -rotate-12',
  9: 'left-[72%] top-[58%]',
  13: 'left-[64%] top-[46%]',
  17: 'left-[37%] top-[48%]',
  21: 'left-[49%] top-[36%]',
  25: 'left-[60%] top-[64%]',
  33: 'left-[48%] top-[42%]',
  37: 'left-[30%] top-[48%]',
};
