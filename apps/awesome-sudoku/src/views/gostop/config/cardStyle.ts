import { CARD_KIND } from '@views/gostop/config/cards';
import type { CardKind, Ribbon } from '@views/gostop/model/types/gostop';
import type { CardMark, HandCardState, MarkCorner, PeekChip } from '@views/gostop/model/types/view';

export const HWATU_IMAGE = {
  width: 240,
  height: 360,
  sizes: '(min-width: 1024px) 96px, 72px',
  back: '/hwatu/back.webp',
} as const;

export const CARD_FACE =
  '@container relative block aspect-[2/3] w-full overflow-hidden rounded-[5px] bg-white shadow-[0_1px_3px_rgb(0_0_0/0.28)] ring-1 ring-black/10';

export const CARD_ART = 'object-cover select-none';

export const CARD_ART_MIRRORED = '-scale-x-100';

export const CARD_BACK =
  'relative block aspect-[2/3] w-full overflow-hidden rounded-[4px] shadow-[0_1px_2px_rgb(0_0_0/0.3)] ring-1 ring-white/55';

export const MONTH_TAG =
  'absolute min-w-[max(15px,22cqw)] rounded-[max(3px,5cqw)] bg-ink/55 px-[3cqw] py-[2.5cqw] text-center text-[max(12px,16cqw)] leading-none font-bold text-white tabular-nums';

export const MONTH_TAG_CORNER_CLASS: Record<MarkCorner, string> = {
  topLeft: 'top-[5cqw] left-[5cqw]',
  bottomLeft: 'bottom-[calc(5cqw+var(--mark-lift,0px))] left-[5cqw]',
};

export const GWANG_SEAL = {
  full: 'absolute top-[3cqw] right-[3cqw] size-[max(20px,44cqw)] drop-shadow-[0_1px_1.5px_rgb(0_0_0/0.5)]',
  mini: 'absolute top-[3cqw] right-[3cqw] size-[50cqw]',
} as const;

export const GWANG_SEAL_SVG = {
  viewBox: '0 0 100 100',
  center: 50,
  radius: 46,
  ringWidth: 7,
  glyphWidth: 10,
  glyph:
    'M50 15V45M31 22L37 37M69 22L63 37M19 50H81M40 51C40 69 33 79 19 86M60 51V78C60 84 62 86 68 86H80C83 86 84 84 84 79',
} as const;

export const RIBBON_TAG =
  'absolute -translate-x-1/2 -translate-y-1/2 rounded-[max(2px,3cqw)] px-[max(1px,1.5cqw)] py-[max(3px,4cqw)] text-[max(11px,14cqw)] leading-none font-bold tracking-[-0.04em] text-white shadow-[0_1px_2px_rgb(0_0_0/0.35)] ring-1 ring-white/85 [writing-mode:vertical-rl]';

export const RIBBON_TAG_LOOK: Partial<Record<Ribbon, { text: string; tone: string }>> = {
  hong: { text: '홍단', tone: 'bg-hwatu-red' },
  cheong: { text: '청단', tone: 'bg-hwatu-blue' },
  cho: { text: '초단', tone: 'bg-hwatu-red' },
};

export const PI_TAG =
  'absolute right-[4cqw] bottom-[calc(4cqw+var(--mark-lift,0px))] rounded-[6cqw] bg-ink px-[6cqw] py-[4cqw] text-[max(12px,21cqw)] leading-none font-bold text-white shadow-[0_1px_2px_rgb(0_0_0/0.4)]';

export const PI_TAG_PREFIX = '×';

export const SSANG_PI_TEXT = `${PI_TAG_PREFIX}2`;

export const PI_MINI_TAG =
  'absolute inset-x-0 bottom-0 bg-ink/85 text-center text-[11px] leading-[13px] font-black tracking-[-0.08em] whitespace-nowrap text-lemon';

export const BONUS_TAG =
  'absolute inset-x-0 top-0 bg-ink/85 py-[2cqw] text-center text-[max(11px,15cqw)] leading-none font-black tracking-[-0.06em] whitespace-nowrap text-lemon';

export const PEEK_MARK =
  'inline-flex h-(--peek-chip) min-w-(--peek-chip) shrink-0 items-center justify-center rounded-[3px] px-[1.5px] text-(length:--peek-font) leading-none font-bold tracking-[-0.06em] shadow-[0_1px_2px_rgb(0_0_0/0.45)] ring-1 ring-white/85';

export const PEEK_SEAL = 'size-(--peek-chip) shrink-0 drop-shadow-[0_1px_1.5px_rgb(0_0_0/0.5)]';

export const PEEK_CHIP: Record<CardMark, PeekChip | null> = {
  gwang: null,
  rainGwang: null,
  godori: { text: '열', tone: 'bg-lemon text-ink' },
  yeol: { text: '열', tone: 'bg-lemon text-ink' },
  hong: { text: '홍', tone: 'bg-hwatu-red text-white' },
  cheong: { text: '청', tone: 'bg-hwatu-blue text-white' },
  cho: { text: '초', tone: 'bg-hwatu-red text-white' },
  plain: { text: '띠', tone: 'bg-hwatu-red text-white' },
  ssangPi: { text: SSANG_PI_TEXT, tone: 'bg-ink text-white' },
  pi: { text: '피', tone: 'bg-white text-ink ring-ink/30' },
};

export const PASS_FACE =
  'flex aspect-[2/3] w-full flex-col items-center justify-center gap-[10%] overflow-hidden rounded-[5px] select-none';

export const HAND_LIST = 'mx-auto flex flex-wrap content-start justify-center gap-x-2.5 lg:flex-nowrap lg:gap-1';

export const HAND_SLOT = 'relative w-(--hand-card) shrink-0 lg:w-[65px] lg:min-w-0 lg:shrink';

export const HAND_CARD_BASE =
  'block w-full cursor-pointer rounded-[5px] transition-[translate,opacity,filter,box-shadow] duration-200 ease-snappy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent aria-disabled:cursor-default';

export const HAND_CARD_STATE: Record<HandCardState, string> = {
  bonus: '-translate-y-2 hover:-translate-y-3',
  match:
    '-translate-y-2 shadow-[0_0_0_3px_rgb(var(--rgb-felt-accent)),0_8px_16px_rgb(0_0_0/0.28)] hover:-translate-y-3',
  open: 'hover:-translate-y-1',
  waiting: 'translate-y-1.5',
};

export const CAPTURE_KINDS: readonly CardKind[] = [CARD_KIND.GWANG, CARD_KIND.YEOL, CARD_KIND.TTI, CARD_KIND.PI];

export const RIVAL_BACKS_MAX = 10;

export type ChongtongCardSize = 'sheet' | 'chip';

export const CHONGTONG_CARD_SIZE: Record<ChongtongCardSize, string> = {
  sheet: 'w-[clamp(40px,11dvh,60px)] shrink-0',
  chip: 'w-6 shrink-0',
};
