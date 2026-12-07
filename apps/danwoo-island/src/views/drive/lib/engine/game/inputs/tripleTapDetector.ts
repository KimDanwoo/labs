import { Events } from '@views/drive/lib/engine/game/events';
import { Pointer } from '@views/drive/lib/engine/game/inputs/pointer';
import {
  extendTapChain,
  isTapGesture,
  isTripleTap,
  type TapPoint,
} from '@views/drive/lib/engine/game/inputs/tripleTap';

const SINGLE_TOUCH = 1;

export class TripleTapDetector {
  readonly events = new Events<{ triple: [] }>();
  #chain: readonly TapPoint[] = [];
  #start: TapPoint | null = null;
  readonly #pointer: Pointer;

  constructor(pointer: Pointer) {
    this.#pointer = pointer;
    pointer.events.on('down', () => this.#handleDown());
    pointer.events.on('pinch', () => this.#cancel());
    pointer.events.on('up', () => this.#handleUp());
  }

  #sample(): TapPoint {
    const { x, y } = this.#pointer.current;
    return { x, y, time: performance.now() };
  }

  #cancel(): void {
    this.#start = null;
    this.#chain = [];
  }

  #handleDown(): void {
    const isSingleTouch = this.#pointer.mode === Pointer.MODE_TOUCH && this.#pointer.touches.length === SINGLE_TOUCH;
    this.#start = isSingleTouch ? this.#sample() : null;
  }

  #handleUp(): void {
    const start = this.#start;
    this.#start = null;
    if (!start) return;
    const end = this.#sample();
    if (!isTapGesture(start, end)) {
      this.#chain = [];
      return;
    }
    this.#chain = extendTapChain(this.#chain, end);
    if (!isTripleTap(this.#chain)) return;
    this.#chain = [];
    this.events.trigger('triple');
  }
}
