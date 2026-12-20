import { Events } from '@views/drive/lib/engine/game/events';
import { FRAME_UNIFORMS } from '@views/drive/lib/engine/game/frameUniforms';

interface FrameWait {
  remaining: number;
  callback: () => void;
}

const MILLISECONDS_PER_SECOND = 1000;
const INITIAL_DELTA = 1 / 60;
const MAX_DELTA = 1 / 30;
const INITIAL_SCALE = 2;
const AVERAGE_WINDOW = 30;
const FRAME_CAP = { rate: 60, tolerance: 0.9 } as const;
const FRAME_SECONDS = 1 / FRAME_CAP.rate;
const MIN_FRAME_SECONDS = FRAME_CAP.tolerance * FRAME_SECONDS;
const MAX_CARRY_SECONDS = FRAME_SECONDS / 2;

const reportedListeners = new WeakSet<object>();

function reportOnce(error: unknown, listener: object): void {
  if (reportedListeners.has(listener)) return;
  reportedListeners.add(listener);
  reportError(error);
}

export class Ticker {
  readonly events = new Events<{ tick: [] }>(reportOnce);
  readonly maxDelta = MAX_DELTA;
  elapsed = 0;
  delta = INITIAL_DELTA;
  scale = INITIAL_SCALE;
  deltaScaled = INITIAL_DELTA * INITIAL_SCALE;
  elapsedScaled = 0;
  deltaAverage = INITIAL_DELTA;
  readonly elapsedUniform = FRAME_UNIFORMS.elapsed;
  readonly deltaUniform = FRAME_UNIFORMS.delta;
  readonly elapsedScaledUniform = FRAME_UNIFORMS.elapsedScaled;
  readonly deltaScaledUniform = FRAME_UNIFORMS.deltaScaled;
  readonly #waits: FrameWait[] = [];
  readonly #recentDeltas: number[] = [];
  #heldFrame: (() => void) | null = null;
  #carry = 0;

  constructor() {
    this.#syncUniforms();
  }

  update(timestamp: number): void {
    const elapsed = timestamp / MILLISECONDS_PER_SECOND;
    const owed = elapsed - this.elapsed + this.#carry;
    if (owed < MIN_FRAME_SECONDS) return;
    this.#carry = Math.min(Math.max(owed - FRAME_SECONDS, 0), MAX_CARRY_SECONDS);
    this.delta = Math.min(elapsed - this.elapsed, this.maxDelta);
    this.elapsed = elapsed;
    this.deltaScaled = this.delta * this.scale;
    this.elapsedScaled += this.deltaScaled;
    this.deltaAverage = this.#averageDelta();
    this.#syncUniforms();
    if (this.#heldFrame) {
      this.#heldFrame();
      return;
    }
    this.#runDueWaits();
    this.events.trigger('tick');
  }

  hold(frame: () => void): () => void {
    this.#heldFrame = frame;
    return () => {
      this.#heldFrame = null;
    };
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
      this.#waits.splice(index, 1);
      index -= 1;
      try {
        wait.callback();
      } catch (error) {
        reportOnce(error, wait.callback);
      }
    }
  }
}
