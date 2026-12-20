import gsap from 'gsap';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { INPUT_MODE } from '@views/drive/lib/engine/game/inputs/inputTypes';
import { requireElement } from '@views/drive/lib/engine/game/utilities/requireElement';

export const LOADER = { elevation: 0.001, smoothing: 10, hideDuration: 0.5 } as const;

export const INTRO_PHASE = { preparing: 'is-preparing', waiting: 'is-waiting', descending: 'is-descending' } as const;

type IntroPhase = (typeof INTRO_PHASE)[keyof typeof INTRO_PHASE];

const INTRO_SELECTOR = '.js-intro';
const START_SELECTOR = '.island-intro-start';
const VEILED_CLASS = 'is-veiled';
const COARSE_POINTER = '(pointer: coarse)';
const XBOX = 'xbox';
const QUEUED_KEYS = ['Enter', ' '];
const REVEALED_MARK = 'danwoo-island:revealed';
const NO_PRESS = null;

function startKey(): string {
  const { inputs } = getGame();
  if (inputs.mode === INPUT_MODE.gamepad) return inputs.gamepad.type === XBOX ? 'A' : '×';
  const isTouch = inputs.mode === INPUT_MODE.touch || window.matchMedia(COARSE_POINTER).matches;
  return isTouch ? '' : 'Enter';
}

const introRoot = (): HTMLElement => requireElement(getGame().domElement, INTRO_SELECTOR, HTMLElement);
const isPreparing = (root: HTMLElement): boolean => root.classList.contains(INTRO_PHASE.preparing);

export function showPreparingCard(): void {
  const root = introRoot();
  root.hidden = false;
  root.classList.add(INTRO_PHASE.preparing);
  requireElement(root, START_SELECTOR, HTMLElement).ariaBusy = 'true';
}

export class IntroPrompt {
  readonly #root: HTMLElement;
  readonly #key: HTMLElement;
  readonly #onPress: (pointerType: string) => void;
  #queuedPress: string | null = NO_PRESS;
  readonly #refresh = (): void => {
    this.#key.textContent = startKey();
  };
  readonly #queueKey = (event: KeyboardEvent): void => {
    const isQueuedKey = isPreparing(this.#root) && QUEUED_KEYS.includes(event.key);
    if (isQueuedKey) this.#queuedPress = '';
  };

  constructor(onPress: (pointerType: string) => void) {
    const { inputs } = getGame();
    this.#onPress = onPress;
    this.#root = introRoot();
    this.#key = requireElement(this.#root, '.js-intro-key', HTMLElement);
    this.#root.addEventListener('click', (event) => {
      const pointerType = event instanceof PointerEvent ? event.pointerType : '';
      if (isPreparing(this.#root)) this.#queuedPress = pointerType;
      else onPress(pointerType);
    });
    window.addEventListener('keydown', this.#queueKey);
    this.#refresh();
    inputs.gamepad.events.on('typeChange', this.#refresh);
    inputs.modeEvents.on('change', this.#refresh);
  }

  setPhase(phase: IntroPhase): void {
    this.#root.hidden = false;
    for (const name of Object.values(INTRO_PHASE)) this.#root.classList.toggle(name, name === phase);
    const wasPreparing = this.#stopQueueing();
    if (wasPreparing) performance.mark(REVEALED_MARK);
    if (phase === INTRO_PHASE.waiting) this.#replayQueuedPress();
  }

  veil(): void {
    this.#root.hidden = false;
    this.#root.classList.add(VEILED_CLASS);
  }

  finish(fadeSeconds: number): void {
    const { inputs } = getGame();
    this.#stopQueueing();
    inputs.gamepad.events.off('typeChange', this.#refresh);
    inputs.modeEvents.off('change', this.#refresh);
    for (const name of Object.values(INTRO_PHASE)) this.#root.classList.remove(name);
    this.#root.classList.remove(VEILED_CLASS);
    this.#root.inert = true;
    gsap.delayedCall(fadeSeconds, () => {
      this.#root.hidden = true;
    });
  }

  #stopQueueing(): boolean {
    window.removeEventListener('keydown', this.#queueKey);
    const start = requireElement(this.#root, START_SELECTOR, HTMLElement);
    const wasPreparing = start.ariaBusy !== null;
    start.ariaBusy = null;
    return wasPreparing;
  }

  #replayQueuedPress(): void {
    const pointerType = this.#queuedPress;
    this.#queuedPress = NO_PRESS;
    if (pointerType !== NO_PRESS) this.#onPress(pointerType);
  }
}
