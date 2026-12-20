import { LEVEL } from '@views/gostop/config/ai';
import { MONTH_COUNT } from '@views/gostop/config/cards';
import { SETTINGS_COPY } from '@views/gostop/config/copy';
import { SIDE } from '@views/gostop/config/game';
import { SPEED } from '@views/gostop/config/playback';
import { STAGES } from '@views/gostop/config/story';
import type { Side } from '@views/gostop/model/types/gostop';
import type { CutInTone } from '@views/gostop/model/types/playback';
import type { RungState } from '@views/gostop/model/types/storyView';

export const MONTHS = Array.from({ length: MONTH_COUNT }, (_, index) => index + 1);

export const FLOOR_CELL: Record<number, string> = {
  1: 'col-start-1 row-start-1',
  2: 'col-start-2 row-start-1',
  3: 'col-start-3 row-start-1',
  4: 'col-start-5 row-start-1',
  5: 'col-start-6 row-start-1',
  6: 'col-start-7 row-start-1',
  7: 'col-start-1 row-start-2',
  8: 'col-start-2 row-start-2',
  9: 'col-start-3 row-start-2',
  10: 'col-start-5 row-start-2',
  11: 'col-start-6 row-start-2',
  12: 'col-start-7 row-start-2',
};

export const DECK_CELL = 'col-start-4 row-span-2 row-start-1 self-center';

export const DECK_BACK_LAYERS = [
  'translate-x-1 -translate-y-1',
  'translate-x-0.5 -translate-y-0.5',
  'translate-0',
] as const;

export const GO_STOP_DETAIL: Record<Side, string> = {
  [SIDE.ME]: 'inline-flex items-center gap-1',
  [SIDE.COMPUTER]: 'inline-flex items-center gap-1 max-lg:sr-only',
};

export const RISK_CHIP =
  'inline-flex h-6 items-center rounded-full bg-hwatu-red/15 px-1.5 text-[12px] whitespace-nowrap lg:px-2 font-bold text-felt-danger ring-1 ring-hwatu-red/60';

export const CUT_IN_TONE: Record<CutInTone, string> = {
  mine: 'bg-lemon text-ink shadow-[0_0_0_3px_rgb(var(--rgb-ink)),0_0_0_5px_rgb(var(--rgb-lemon)),0_18px_40px_rgb(0_0_0/0.5)]',
  rival:
    'bg-[rgb(200,32,50)] text-white shadow-[0_0_0_3px_rgb(var(--rgb-ink)),0_0_0_5px_rgb(200,32,50),0_18px_40px_rgb(0_0_0/0.5)]',
};

export const CUT_IN_TEXT: Record<CutInTone, string> = {
  mine: '[text-shadow:0_3px_0_rgb(255_255_255/0.55)]',
  rival: '[text-shadow:0_3px_0_rgb(0_0_0/0.35)]',
};

export const CUT_IN_TAG: Record<CutInTone, string> = {
  mine: 'absolute bottom-1 left-[16%] rounded-full bg-ink px-2 text-[12px] leading-5 font-bold text-lemon lg:bottom-1.5',
  rival:
    'absolute top-1 right-[16%] rounded-full bg-white px-2 text-[12px] leading-5 font-bold text-[rgb(200,32,50)] lg:top-1.5',
};

export const RUNG_NAME_CLASS: Record<RungState, string> = {
  passed: 'text-text-tertiary',
  current: 'font-extrabold text-text-primary',
  locked: 'text-text-tertiary opacity-70',
};

export const SHEET_ACTIONS = 'sticky -bottom-6 z-10 -mb-6 bg-surface-elevated pt-3 pb-6';

export const STATUS_PILL = 'narrow-phone:px-2.5';

export const SIDE_NAME_CLASS = 'text-[13px] font-bold text-on-felt/85';

export const RECORD_FIELDS = ['played', 'wins', 'losses', 'draws', 'streak', 'bestPoints'] as const;

export const SPEED_OPTIONS = [
  { value: SPEED.NORMAL, label: SETTINGS_COPY.speedNormal },
  { value: SPEED.FAST, label: SETTINGS_COPY.speedFast },
] as const;

export const LEVEL_OPTIONS = [LEVEL.EASY, LEVEL.NORMAL, LEVEL.HARD, LEVEL.EXPERT] as const;

export const RIVAL_OPTIONS = STAGES.map((stage) => stage.rival);

export const FINISH_STAGGER_MS = 90;

export const JOKBO_CHIP = {
  base: 'inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-[13px] font-bold',
  open: 'bg-surface-elevated text-text-secondary ring-1 ring-border-light',
  done: 'bg-lemon text-ink',
} as const;

export type GukjinTone = 'table' | 'sheet';

export const GUKJIN_SWITCH: Record<GukjinTone, { frame: string; track: string; label: string; preview: string }> = {
  table: {
    frame: 'bg-felt-well text-on-felt ring-on-felt/20',
    track: 'bg-on-felt/12',
    label: 'text-on-felt/70',
    preview: 'text-felt-accent',
  },
  sheet: {
    frame: 'bg-surface-elevated text-text-primary ring-border-light',
    track: 'bg-weak',
    label: 'text-text-secondary',
    preview: 'text-text-primary',
  },
};

export const ASK_TAP_GUARD_MS = 500;

export const PEEK_CROWD_LIMIT = 2;

export const CAPTURED_PEEK =
  'relative z-20 inline-flex h-7 min-w-7 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-full bg-on-felt/10 px-1.5 text-[12px] font-bold whitespace-nowrap text-felt-accent ring-1 ring-felt-accent/45 transition-colors duration-150 before:absolute before:-inset-2 hover:bg-on-felt/18 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-felt-accent data-[compact=false]:pr-2.5';
