import { Events } from '@views/drive/lib/engine/game/events';

export const QUALITY = { high: 0, low: 1 } as const;
export type QualityLevel = (typeof QUALITY)[keyof typeof QUALITY];

const MOBILE_AGENT = /Mobi|Android|iPhone|iPad|iPod/i;
const DESKTOP_SAFARI_AGENT = /Macintosh/;
const TABLET_TOUCH_POINTS = 1;
const WATCH = {
  slowDelta: 1 / 40,
  healthyDelta: 1 / 55,
  holdSeconds: 3,
  warmupSeconds: 8,
  stallSeconds: 0.5,
  settleSeconds: 3,
  recoverSeconds: 20,
  maxDrops: 2,
} as const;

export const VERDICT = { keep: 'keep', lower: 'lower', raise: 'raise' } as const;
export type Verdict = (typeof VERDICT)[keyof typeof VERDICT];

export interface FrameWatch {
  last: number | null;
  quietUntil: number;
  slowSince: number | null;
  healthySince: number | null;
  drops: number;
}

interface WatchedFrame {
  elapsed: number;
  deltaAverage: number;
  isHidden: boolean;
  isLowered: boolean;
}

interface FrameTiming {
  elapsed: number;
  deltaAverage: number;
  isPaused?: boolean;
}

export function createFrameWatch(): FrameWatch {
  return { last: null, quietUntil: 0, slowSince: null, healthySince: null, drops: 0 };
}

export function quietFor(watch: FrameWatch, elapsed: number, seconds: number): void {
  watch.quietUntil = Math.max(watch.quietUntil, elapsed + seconds);
  watch.slowSince = null;
  watch.healthySince = null;
}

function judgeDrop(watch: FrameWatch, elapsed: number, deltaAverage: number): Verdict {
  if (deltaAverage <= WATCH.slowDelta) {
    watch.slowSince = null;
    return VERDICT.keep;
  }
  watch.slowSince ??= elapsed;
  if (elapsed - watch.slowSince < WATCH.holdSeconds) return VERDICT.keep;
  watch.drops += 1;
  return VERDICT.lower;
}

function judgeRecovery(watch: FrameWatch, elapsed: number, deltaAverage: number): Verdict {
  if (watch.drops >= WATCH.maxDrops) return VERDICT.keep;
  if (deltaAverage > WATCH.healthyDelta) {
    watch.healthySince = null;
    return VERDICT.keep;
  }
  watch.healthySince ??= elapsed;
  return elapsed - watch.healthySince < WATCH.recoverSeconds ? VERDICT.keep : VERDICT.raise;
}

export function judgeFrame(watch: FrameWatch, { elapsed, deltaAverage, isHidden, isLowered }: WatchedFrame): Verdict {
  const gap = watch.last === null ? 0 : elapsed - watch.last;
  if (watch.last === null) quietFor(watch, elapsed, WATCH.warmupSeconds);
  watch.last = elapsed;
  const isStalled = isHidden || gap > WATCH.stallSeconds;
  if (isStalled) quietFor(watch, elapsed, WATCH.settleSeconds);
  if (elapsed < watch.quietUntil) return VERDICT.keep;
  const verdict = isLowered ? judgeRecovery(watch, elapsed, deltaAverage) : judgeDrop(watch, elapsed, deltaAverage);
  if (verdict !== VERDICT.keep) quietFor(watch, elapsed, WATCH.settleSeconds);
  return verdict;
}

interface DeviceHints {
  userAgent: string;
  maxTouchPoints: number;
}

export function initialLevel({ userAgent, maxTouchPoints }: DeviceHints): QualityLevel {
  const isTabletAsDesktop = DESKTOP_SAFARI_AGENT.test(userAgent) && maxTouchPoints > TABLET_TOUCH_POINTS;
  const isLowEndDevice = MOBILE_AGENT.test(userAgent) || isTabletAsDesktop;
  return isLowEndDevice ? QUALITY.low : QUALITY.high;
}

export class Quality {
  readonly events = new Events<{ change: [QualityLevel] }>();
  level: QualityLevel;
  readonly #initial: QualityLevel;
  #isChosen = false;
  #isLowered = false;
  readonly #watch = createFrameWatch();
  readonly #isHidden: () => boolean;

  constructor(hints: DeviceHints = navigator, isHidden: () => boolean = () => document.hidden) {
    this.#initial = initialLevel(hints);
    this.level = this.#initial;
    this.#isHidden = isHidden;
  }

  useAutomatic(): void {
    this.#isChosen = false;
    this.#isLowered = false;
    Object.assign(this.#watch, createFrameWatch());
    this.#apply(this.#initial);
  }

  changeLevel(level: QualityLevel = QUALITY.high): void {
    this.#isChosen = true;
    this.#apply(level);
  }

  observeFrame({ elapsed, deltaAverage, isPaused = false }: FrameTiming): void {
    if (this.#isChosen) return;
    const isStartedLow = this.level === QUALITY.low && !this.#isLowered;
    if (isStartedLow) return;
    const verdict = judgeFrame(this.#watch, {
      elapsed,
      deltaAverage,
      isHidden: isPaused || this.#isHidden(),
      isLowered: this.#isLowered,
    });
    if (verdict === VERDICT.keep) return;
    this.#isLowered = verdict === VERDICT.lower;
    this.#apply(this.#isLowered ? QUALITY.low : QUALITY.high);
  }

  #apply(level: QualityLevel): void {
    if (level === this.level) return;
    this.level = level;
    this.events.trigger('change', level);
  }
}
