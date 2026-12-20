import type * as THREE from 'three/webgpu';

import { ScreenArrow } from '@views/drive/lib/engine/game/screenArrow';
import { writeDigits, writeTickingDigits } from '@views/drive/lib/engine/game/utilities/digitBoxes';
import { requireElement } from '@views/drive/lib/engine/game/utilities/requireElement';
import { formatRaceDelta, formatRaceTime, toMilliseconds } from '@views/drive/lib/engine/game/utilities/time';
import { progressLabel } from '@views/drive/lib/engine/game/world/areas/circuitRaceState';

const ACTIVE = 'is-active';
const SPLIT_STATE = { ahead: 'ahead', behind: 'behind' } as const;
export const HOLD_MILLISECONDS = 1000;
export type CountKind = 'ready' | 'go';

function replay(element: HTMLElement): void {
  element.classList.remove(ACTIVE);
  element.getBoundingClientRect();
  element.classList.add(ACTIVE);
}

export class CircuitHud {
  readonly resetButton: HTMLElement;
  readonly #root = requireElement(document, '.js-circuit-hud', HTMLElement);
  readonly #status = requireElement(this.#root, '.js-status', HTMLElement);
  readonly #progress = requireElement(this.#root, '.js-progress', HTMLElement);
  readonly #clock = requireElement(this.#root, '.js-clock', HTMLElement);
  readonly #clockText = requireElement(this.#root, '.js-clock-text', HTMLElement);
  readonly #split = requireElement(this.#root, '.js-split', HTMLElement);
  readonly #best = requireElement(this.#root, '.js-best', HTMLElement);
  readonly #bestTime = requireElement(this.#best, '.js-best-time', HTMLElement);
  readonly #count = requireElement(this.#root, '.js-count', HTMLElement);
  readonly #countLabel = requireElement(this.#count, '.js-count-label', HTMLElement);
  readonly #arrow = new ScreenArrow(requireElement(this.#root, '.js-arrow', HTMLElement));
  readonly #checkpointCount: number;
  #clockMilliseconds = -1;
  #clockLabel = '';

  constructor(checkpointCount: number) {
    this.#checkpointCount = checkpointCount;
    this.resetButton = requireElement(this.#root, '.js-reset', HTMLElement);
    this.#root.style.setProperty('--circuit-hold', `${HOLD_MILLISECONDS}ms`);
  }

  show(): void {
    this.setProgress(0);
    this.setClock(0);
    this.#split.classList.remove(ACTIVE);
    this.#root.classList.add(ACTIVE);
  }

  hide(): void {
    this.#root.classList.remove(ACTIVE);
    this.#arrow.hide();
    this.#count.classList.remove(ACTIVE);
    this.setTiming(false);
  }

  setProgress(reached: number): void {
    this.#progress.textContent = progressLabel(reached, this.#checkpointCount);
    this.#status.classList.toggle('is-final', reached >= this.#checkpointCount);
  }

  setClock(seconds: number): void {
    const milliseconds = toMilliseconds(seconds);
    if (milliseconds === this.#clockMilliseconds) return;
    this.#clockMilliseconds = milliseconds;
    const time = formatRaceTime(seconds);
    writeTickingDigits(this.#clock, time);
    this.#labelClock(time.slice(0, time.indexOf('.')));
  }

  setBest(seconds: number | null): void {
    this.#best.hidden = seconds === null;
    if (seconds !== null) writeDigits(this.#bestTime, formatRaceTime(seconds));
  }

  #labelClock(label: string): void {
    if (label === this.#clockLabel) return;
    this.#clockLabel = label;
    this.#clockText.textContent = label;
  }

  count(label: string, kind: CountKind): void {
    this.#countLabel.textContent = label;
    this.#count.dataset.kind = kind;
    replay(this.#count);
  }

  flashSplit(time: number, reference: number | undefined): void {
    if (reference === undefined) return;
    writeDigits(this.#split, formatRaceDelta(time, reference));
    const isAhead = toMilliseconds(time) <= toMilliseconds(reference);
    this.#split.dataset.state = isAhead ? SPLIT_STATE.ahead : SPLIT_STATE.behind;
    replay(this.#split);
  }

  setTiming(isTiming: boolean): void {
    this.#root.classList.toggle('is-timing', isTiming);
    if (!isTiming) this.setHolding(false);
  }

  setHolding(isHolding: boolean): void {
    this.resetButton.classList.toggle('is-holding', isHolding);
  }

  pointTo(target: THREE.Vector3 | null): void {
    this.#arrow.pointTo(target);
  }
}
