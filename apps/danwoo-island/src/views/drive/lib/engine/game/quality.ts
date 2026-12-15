import { Events } from '@views/drive/lib/engine/game/events';

export const QUALITY = { high: 0, low: 1 } as const;
export type QualityLevel = (typeof QUALITY)[keyof typeof QUALITY];

const MOBILE_AGENT = /Mobi|Android|iPhone|iPad|iPod/i;
const DESKTOP_SAFARI_AGENT = /Macintosh/;
const TABLET_TOUCH_POINTS = 1;
const AUTO_LOW = { slowDelta: 1 / 40, holdSeconds: 3, warmupSeconds: 8 } as const;
const AUTO_HIGH = { fastDelta: 1 / 55, holdSeconds: 10, maxRecoveries: 1 } as const;

interface FrameTiming {
  elapsed: number;
  deltaAverage: number;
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
  #firstSeen: number | null = null;
  #slowSince: number | null = null;
  #fastSince: number | null = null;
  #isAutoLow = false;
  #recoveries = 0;

  constructor(hints: DeviceHints = navigator) {
    this.#initial = initialLevel(hints);
    this.level = this.#initial;
  }

  useAutomatic(): void {
    this.#isChosen = false;
    this.#isAutoLow = false;
    this.#recoveries = 0;
    this.#firstSeen = null;
    this.#slowSince = null;
    this.#fastSince = null;
    this.#apply(this.#initial);
  }

  changeLevel(level: QualityLevel = QUALITY.high): void {
    this.#isChosen = true;
    this.#apply(level);
  }

  observeFrame(timing: FrameTiming): void {
    if (this.#isChosen) return;
    if (this.level === QUALITY.low) {
      this.#watchRecovery(timing);
      return;
    }
    this.#watchSlowdown(timing);
  }

  #watchSlowdown({ elapsed, deltaAverage }: FrameTiming): void {
    this.#firstSeen ??= elapsed;
    if (elapsed - this.#firstSeen < AUTO_LOW.warmupSeconds) return;
    if (deltaAverage <= AUTO_LOW.slowDelta) {
      this.#slowSince = null;
      return;
    }
    this.#slowSince ??= elapsed;
    if (elapsed - this.#slowSince < AUTO_LOW.holdSeconds) return;
    this.#isAutoLow = true;
    this.#fastSince = null;
    this.#apply(QUALITY.low);
  }

  #watchRecovery({ elapsed, deltaAverage }: FrameTiming): void {
    const canRecover = this.#isAutoLow && this.#recoveries < AUTO_HIGH.maxRecoveries;
    if (!canRecover) return;
    if (deltaAverage > AUTO_HIGH.fastDelta) {
      this.#fastSince = null;
      return;
    }
    this.#fastSince ??= elapsed;
    if (elapsed - this.#fastSince < AUTO_HIGH.holdSeconds) return;
    this.#recoveries += 1;
    this.#isAutoLow = false;
    this.#slowSince = null;
    this.#apply(QUALITY.high);
  }

  #apply(level: QualityLevel): void {
    if (level === this.level) return;
    this.level = level;
    this.events.trigger('change', level);
  }
}
