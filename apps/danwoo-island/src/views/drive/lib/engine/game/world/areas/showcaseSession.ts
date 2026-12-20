import gsap from 'gsap';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import type { Action } from '@views/drive/lib/engine/game/inputs/inputTypes';
import { focusInside, rememberFocus } from '@views/drive/lib/engine/game/utilities/focusReturn';
import { requireElement } from '@views/drive/lib/engine/game/utilities/requireElement';
import type { CinematicShot } from '@views/drive/lib/engine/game/view/cinematic';
import { fadeShades, type Shades } from '@views/drive/lib/engine/game/world/areas/showcaseVisuals';

export type ShowcaseState = 'closed' | 'opening' | 'open' | 'closing';

interface ShowcaseSessionOptions {
  readonly shot: () => CinematicShot;
  readonly shades: Shades;
  readonly setIntersectsActive: (isActive: boolean) => void;
}

interface ShowcaseControls {
  readonly isOpen: () => boolean;
  readonly openUrl: () => void;
  readonly close: () => void;
}

const TRANSITION_DURATION = 1.5;
const RECOVER_POINTS_DELAY = 1;
const HUD_BUTTON = '.js-showcase-button';
const HUD_CAPTION = '.js-showcase-caption';
const HUD = '.js-showcase-controls';
const FOCUS_AFTER_CLOSE = '.js-map-trigger';
const FOCUS_ON_OPEN = '.js-showcase-button[data-name="open"]';

export class ShowcaseSession {
  #state: ShowcaseState = 'closed';
  #transition: gsap.core.Tween | null = null;
  readonly #game = getGame();
  readonly #shot: () => CinematicShot;
  readonly #shades: Shades;
  readonly #hud = requireElement(document, HUD, HTMLElement);
  readonly #setIntersectsActive: (isActive: boolean) => void;
  #returnFocus: () => void = () => undefined;

  constructor({ shot, shades, setIntersectsActive }: ShowcaseSessionOptions) {
    this.#shot = shot;
    this.#shades = shades;
    this.#setIntersectsActive = setIntersectsActive;
  }

  get state(): ShowcaseState {
    return this.#state;
  }

  get isOpen(): boolean {
    return this.#state === 'open';
  }

  get isShown(): boolean {
    return this.#state === 'open' || this.#state === 'opening';
  }

  get isHidden(): boolean {
    return this.#state === 'closed' || this.#state === 'closing';
  }

  #transitionTo(transient: ShowcaseState, settled: ShowcaseState): void {
    this.#state = transient;
    this.#transition?.kill();
    this.#transition = gsap.delayedCall(TRANSITION_DURATION, () => {
      this.#state = settled;
      this.#transition = null;
    });
  }

  open(): void {
    if (this.isShown) return;
    this.#transitionTo('opening', 'open');
    const { inputs, view, interactivePoints, physicalVehicle, audio } = this.#game;
    inputs.filters.delete('wandering');
    inputs.filters.add('cinematic');
    view.cinematic.start(this.#shot());
    interactivePoints.temporaryHide();
    fadeShades(this.#shades, 'open');
    this.#setIntersectsActive(true);
    physicalVehicle.deactivate();
    inputs.interactiveButtons.clearItems();
    audio.groups.get('click')?.play(true);
    this.#returnFocus = rememberFocus(this.#hud, requireElement(document, FOCUS_AFTER_CLOSE, HTMLElement));
    focusInside(this.#hud, this.#hud.querySelector<HTMLElement>(FOCUS_ON_OPEN));
  }

  close(): void {
    if (this.isHidden) return;
    this.#transitionTo('closing', 'closed');
    const { inputs, view, interactivePoints, physicalVehicle, audio } = this.#game;
    const hasHudFocus = this.#hud.contains(document.activeElement);
    const wasCinematic = inputs.filters.delete('cinematic');
    if (wasCinematic) inputs.filters.add('wandering');
    if (hasHudFocus) this.#returnFocus();
    view.cinematic.end();
    fadeShades(this.#shades, 'close');
    gsap.delayedCall(RECOVER_POINTS_DELAY, () => interactivePoints.recover());
    this.#setIntersectsActive(false);
    physicalVehicle.activate();
    inputs.interactiveButtons.clearItems();
    audio.groups.get('click')?.play(false);
  }
}

export function bindShowcaseInputs({ isOpen, openUrl, close }: ShowcaseControls): void {
  const { inputs } = getGame();
  inputs.events.on('interact', (action: Action) => {
    const shouldOpenUrl = !action.active && isOpen();
    if (shouldOpenUrl) openUrl();
  });

  const handlers: Record<string, () => void> = { open: openUrl, close };
  const hud = requireElement(document, HUD, HTMLElement);
  for (const button of hud.querySelectorAll<HTMLButtonElement>(HUD_BUTTON)) {
    const handler = handlers[button.dataset.name ?? ''];
    button.addEventListener('click', () => {
      if (isOpen()) handler?.();
    });
  }
}

export function showcaseCaption(): (text: string) => void {
  const caption = requireElement(document, HUD_CAPTION, HTMLElement);
  return (text) => {
    caption.textContent = text;
  };
}
