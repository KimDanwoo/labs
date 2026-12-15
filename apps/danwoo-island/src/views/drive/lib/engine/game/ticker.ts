import { uniform } from 'three/tsl';

import { Events } from '@views/drive/lib/engine/game/events';

interface FrameWait {
  remaining: number;
  callback: () => void;
}

const MILLISECONDS_PER_SECOND = 1000;
const FRAME_SECONDS = 1 / 60;
const MAX_DELTA = 1 / 30;
const INITIAL_SCALE = 2;
const AVERAGE_WINDOW = 30;
const TIMING_MARGIN = 3 / MILLISECONDS_PER_SECOND;

export class Ticker {
  readonly events = new Events<{ tick: [] }>();
  readonly maxDelta = MAX_DELTA;
  elapsed = 0;
  delta = FRAME_SECONDS;
  scale = INITIAL_SCALE;
  deltaScaled = FRAME_SECONDS * INITIAL_SCALE;
  elapsedScaled = 0;
  deltaAverage = FRAME_SECONDS;
  readonly elapsedUniform = uniform(0);
  readonly deltaUniform = uniform(FRAME_SECONDS);
  readonly elapsedScaledUniform = uniform(0);
  readonly deltaScaledUniform = uniform(FRAME_SECONDS * INITIAL_SCALE);
  #nextFrame = FRAME_SECONDS;
  readonly #waits: FrameWait[] = [];
  readonly #recentDeltas: number[] = [];

  update(timestamp: number): void {
    const elapsed = timestamp / MILLISECONDS_PER_SECOND;
    if (elapsed + TIMING_MARGIN < this.#nextFrame) return;
    const hasMissedFrame = elapsed - this.#nextFrame >= FRAME_SECONDS;
    this.#nextFrame = (hasMissedFrame ? elapsed : this.#nextFrame) + FRAME_SECONDS;
    this.delta = Math.min(elapsed - this.elapsed, this.maxDelta);
    this.elapsed = elapsed;
    this.deltaScaled = this.delta * this.scale;
    this.elapsedScaled += this.deltaScaled;
    this.deltaAverage = this.#averageDelta();
    this.#syncUniforms();
    this.#runDueWaits();
    this.events.trigger('tick');
  }

  wait(frames: number, callback: () => void): void {
    this.#waits.push({ remaining: frames, callback });
  }

  #averageDelta(): number {
    this.#recentDeltas.unshift(this.delta);
    this.#recentDeltas.length = Math.min(this.#recentDeltas.length, AVERAGE_WINDOW);
    return this.#recentDeltas.reduce((total, value) => total + value, 0) / this.#recentDeltas.length;
  }

  #syncUniforms(): void {
    this.elapsedUniform.value = this.elapsed;
    this.deltaUniform.value = this.delta;
    this.elapsedScaledUniform.value = this.elapsedScaled;
    this.deltaScaledUniform.value = this.deltaScaled;
  }

  #runDueWaits(): void {
    for (let index = 0; index < this.#waits.length; index += 1) {
      const wait = this.#waits[index];
      if (!wait) continue;
      wait.remaining -= 1;
      if (wait.remaining > 0) continue;
      wait.callback();
      this.#waits.splice(index, 1);
      index -= 1;
    }
  }
}
