import gsap from 'gsap';
import { color, renderGroup, uniform, vec2 } from 'three/tsl';
import * as THREE from 'three/webgpu';

import type { Audio } from '@views/drive/lib/engine/game/audio';
import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { GUIDE_STORAGE_KEY } from '@views/drive/lib/engine/game/guideRules';
import { type Action, type ActionTrigger, INPUT_MODE } from '@views/drive/lib/engine/game/inputs/inputTypes';
import { prefersDataSaving } from '@views/drive/lib/engine/game/jukebox/idle';
import { TICK_ORDER } from '@views/drive/lib/engine/game/tickOrder';
import { clamp } from '@views/drive/lib/engine/game/utilities/maths';
import { prefersReducedMotion } from '@views/drive/lib/engine/game/utilities/reducedMotion';
import { readStored } from '@views/drive/lib/engine/game/utilities/storage';
import type { OverviewFrame } from '@views/drive/lib/engine/game/view/overviewFrame';
import { SPHERICAL } from '@views/drive/lib/engine/game/view/viewConfig';
import { INTRO_PHASE, IntroPrompt } from '@views/drive/lib/engine/game/world/introPrompt';
import { ISLANDS } from '@views/drive/lib/engine/game/world/layout/islandLayout';
import { TIDE_LAYER, TIDE_REVEAL } from '@views/drive/lib/engine/game/world/tideLoading';
import { setStartupStage, STARTUP } from '@views/drive/lib/engine/islandStartup';

const SKIP_PATTERN = /skip/i;
const LOADING_RADIUS = 12.3;
const FRAME_MARGIN = { top: 0.1, side: 0.05, bottom: 0.24 } as const;
const TIDE = { reach: 1.3, seconds: 1.7, foam: 0.012, ease: 'power1.inOut', promptAt: 0.75 } as const;
const UNBOUNDED_RADIUS = 99999;
const DESCENT = { firstVisit: 5.5, returning: 2.2, ease: 'sine.inOut', pressGap: 0.35 } as const;
const SWEEP = { firstVisit: -0.6, returning: -0.3 } as const;
const FLARE_SECONDS = 1.2;
const LANDING_WAIT_SECONDS = 1;
const DROP = { lead: 0.45, height: 1.5 } as const;
const OVERVIEW_PITCH = 1;
const FADE_SECONDS = 0.25;
const AREA_SWAP_BELOW = 0.02;
const GAMEPLAY_ZOOM = 0;
const WORLD_LAYER = 0;
const TOUCH_POINTER = 'touch';
const BLEED = {
  blots: { frequency: 0.035, strength: 0.5 },
  fibers: { frequency: 0.42, strength: 0.08 },
} as const;
const CONFIRM_KEYS = ['Gamepad.cross', 'Keyboard.Enter', 'Keyboard.Space'];
const DRIVE_KEYS = ['Keyboard.ArrowUp', 'Keyboard.ArrowDown', 'Keyboard.KeyW', 'Keyboard.KeyS'];
const START_ACTION = 'introStart';
const ACTION_TRIGGER = { start: 'start' } as const satisfies Record<string, ActionTrigger>;
const FILTER = { intro: 'intro', wandering: 'wandering' } as const;
const STATE = { loading: 'loading', waiting: 'waiting', descending: 'descending', landed: 'landed' } as const;

type State = (typeof STATE)[keyof typeof STATE];

interface RevealHooks {
  sceneReady: Promise<void>;
  isLandingReady: () => boolean;
  onLanded: () => void;
}

const tweenSeconds = (seconds: number): number => seconds * getGame().time.defaultScale;
const isSkipping = (): boolean => SKIP_PATTERN.test(location.hash);
const isReturning = (): boolean => readStored(GUIDE_STORAGE_KEY) !== null;
const descentEase = gsap.parseEase(DESCENT.ease);
const ISLAND_POINTS = ISLANDS.flatMap(({ outline }) => outline.map(([x, z]) => new THREE.Vector3(x, 0, z)));

export class Reveal {
  readonly position = new THREE.Vector3();
  readonly position2Uniform = uniform(vec2(0, 0)).setGroup(renderGroup);
  readonly distance = uniform(0).setGroup(renderGroup);
  readonly isParting = this.distance.lessThan(UNBOUNDED_RADIUS);
  readonly thickness = uniform(1).setGroup(renderGroup);
  readonly scale = uniform(1).setGroup(renderGroup);
  readonly color = uniform(color(TIDE_REVEAL.color)).setGroup(renderGroup);
  readonly intensity = uniform(TIDE_REVEAL.intensity).setGroup(renderGroup);
  readonly #sound: ReturnType<Audio['register']>;
  readonly #prompt = new IntroPrompt((pointerType) => this.#press(pointerType));
  #flightSeconds = Infinity;
  #frame: OverviewFrame = { center: new THREE.Vector3(), radius: 1 };
  readonly #focus = new THREE.Vector3();
  #state: State = STATE.loading;
  #startedAt = 0;
  readonly #sweep = isReturning() ? SWEEP.returning : SWEEP.firstVisit;
  #isHoldingCar = false;
  #hooks: RevealHooks = { sceneReady: Promise.resolve(), isLandingReady: () => true, onLanded: () => undefined };
  readonly #update = (): void => this.#tick();
  readonly #reframe = (): void => this.#frameIsland();
  readonly #pressKey = (action: Action): void => {
    if (action.trigger === ACTION_TRIGGER.start) this.#press('');
  };

  constructor() {
    const game = getGame();
    this.#sound = game.audio.register({
      path: 'sounds/reveal/reveal-1.mp3',
      autoplay: false,
      loop: false,
      volume: 0.5,
      preload: true,
    });
    game.view.zoom.baseRatio = GAMEPLAY_ZOOM;
    game.view.zoom.smoothedRatio = GAMEPLAY_ZOOM;
    game.view.overview.amount = 1;
    game.view.overview.yaw = this.#sweep;
    game.view.overview.pitch = OVERVIEW_PITCH;
    game.view.isLanding = true;
    game.view.camera.layers.set(TIDE_LAYER);
    this.#frameIsland();
    game.view.focusPoint.smoothedPosition.copy(this.#frame.center);
    game.viewport.events.on('change', this.#reframe);
    game.ticker.events.on('tick', this.#update, TICK_ORDER.reveal);
  }

  get loaderScale(): number {
    const { view, viewport } = getGame();
    const halfFov = THREE.MathUtils.degToRad(view.camera.fov / 2);
    const visibleWidth = 2 * this.#frame.radius * Math.tan(halfFov) * viewport.ratio;
    return Math.min(this.scale.value, visibleWidth / LOADING_RADIUS);
  }

  distanceFrom(position: THREE.Node<'vec2'>): THREE.Node<'float'> {
    const { noises } = getGame();
    const offset = position.sub(this.position2Uniform).div(this.scale).toVar();
    const blots = noises.sample(noises.perlin, offset.mul(BLEED.blots.frequency)).r.sub(0.5).mul(BLEED.blots.strength);
    const fibers = noises
      .sample(noises.perlin, offset.mul(BLEED.fibers.frequency))
      .r.sub(0.5)
      .mul(BLEED.fibers.strength);
    return offset.length().mul(this.scale).div(blots.add(fibers).add(1));
  }

  start(hooks: RevealHooks): void {
    const game = getGame();
    this.#hooks = hooks;
    const { intro } = game.world;
    if (!intro) throw new Error('Intro is already finished');
    game.inputs.addActions([{ name: START_ACTION, categories: ['intro'], keys: [...CONFIRM_KEYS, ...DRIVE_KEYS] }]);
    intro.hideLoader(() => {
      void hooks.sceneReady.then(() => this.#openTide());
    });
  }

  #openTide(): void {
    const game = getGame();
    this.#state = STATE.waiting;
    game.view.camera.layers.enable(WORLD_LAYER);
    this.#partTide();
    if (!prefersDataSaving()) game.audio.preloadMusic();
    game.inputs.events.on(START_ACTION, this.#pressKey);
    if (isSkipping()) this.#land();
    gsap.delayedCall(tweenSeconds(TIDE.promptAt), () => {
      setStartupStage(STARTUP.ready);
      if (this.#state === STATE.waiting) this.#prompt.setPhase(INTRO_PHASE.waiting);
    });
  }

  #frameIsland(): void {
    const isFlying = this.#state === STATE.descending || this.#state === STATE.landed;
    if (isFlying) return;
    const { view, viewport } = getGame();
    const { width, height } = viewport;
    this.#frame = view.frameOverview(ISLAND_POINTS, {
      top: height * FRAME_MARGIN.top,
      bottom: height * FRAME_MARGIN.bottom,
      left: width * FRAME_MARGIN.side,
      right: width * FRAME_MARGIN.side,
    });
    const { center, radius } = this.#frame;
    this.position.copy(center);
    this.position2Uniform.value.set(center.x, center.z);
    this.scale.value = radius / LOADING_RADIUS;
    this.thickness.value = radius * TIDE.foam;
    view.enterOverview(radius);
    if (this.#state === STATE.loading) return;
    getGame().world.intro?.place();
  }

  #partTide(): void {
    if (prefersReducedMotion()) {
      this.distance.value = UNBOUNDED_RADIUS;
      return;
    }
    this.distance.value = 0;
    gsap.to(this.distance, {
      value: this.#frame.radius * TIDE.reach,
      ease: TIDE.ease,
      duration: tweenSeconds(TIDE.seconds),
      overwrite: true,
      onComplete: () => {
        this.distance.value = UNBOUNDED_RADIUS;
      },
    });
  }

  #press(pointerType: string): void {
    const { inputs, ticker } = getGame();
    if (pointerType === TOUCH_POINTER) inputs.updateMode(INPUT_MODE.touch);
    if (this.#state === STATE.waiting) {
      this.#descend();
      return;
    }
    const isSecondPress = this.#state === STATE.descending && ticker.elapsed - this.#startedAt > DESCENT.pressGap;
    if (isSecondPress) this.#land();
  }

  #descend(): void {
    const game = getGame();
    this.#state = STATE.descending;
    this.#startedAt = game.ticker.elapsed;
    game.audio.init();
    this.#sound.play();
    this.#prompt.setPhase(INTRO_PHASE.descending);
    if (prefersReducedMotion()) {
      this.#prompt.veil();
      gsap.delayedCall(tweenSeconds(FADE_SECONDS), () => this.#land());
      return;
    }
    this.#flightSeconds = isReturning() ? DESCENT.returning : DESCENT.firstVisit;
    this.#holdCar();
  }

  #flightElapsed(): number {
    if (this.#state !== STATE.descending) return 0;
    return getGame().ticker.elapsed - this.#startedAt;
  }

  #tick(): void {
    const seconds = this.#flightSeconds;
    const overtime = this.#flightElapsed() - seconds;
    const isWaitingForLanding = !this.#hooks.isLandingReady() && overtime < LANDING_WAIT_SECONDS;
    const shouldLand = overtime >= 0 && !isWaitingForLanding;
    if (shouldLand) {
      this.#land();
      return;
    }
    const elapsed = Math.min(this.#flightElapsed(), seconds);
    const { view } = getGame();
    const { center, radius } = this.#frame;
    const eased = descentEase(elapsed / seconds);
    const driveRadius = SPHERICAL.radius.max + view.ratioOverflow * SPHERICAL.nonIdealRatioOffset;
    const flightRadius = driveRadius * (radius / driveRadius) ** (1 - eased);
    const amount = (flightRadius - driveRadius) / (radius - driveRadius);
    view.overview.radius = radius;
    view.overview.amount = amount;
    view.overview.yaw = this.#sweep * (1 - eased);
    view.overview.pitch = OVERVIEW_PITCH - descentEase(clamp((elapsed - seconds) / FLARE_SECONDS + 1, 0, 1));
    if (elapsed >= seconds - DROP.lead) this.#dropCar();
    const isNearlyDown = this.#state === STATE.descending && amount < AREA_SWAP_BELOW;
    if (isNearlyDown) view.leaveOverview();
    view.focusPoint.isTracking = false;
    const focus = this.#state === STATE.descending ? view.landingFocus(this.#focus).lerp(center, amount) : center;
    view.focusPoint.position.copy(focus);
    view.focusPoint.smoothedPosition.copy(focus);
  }

  #holdCar(): void {
    const { physicalVehicle, respawns } = getGame();
    const { x, y, z } = physicalVehicle.position;
    physicalVehicle.moveTo({ x, y: y + DROP.height, z }, respawns.getDefault().rotation);
    physicalVehicle.deactivate();
    this.#isHoldingCar = true;
  }

  #dropCar(): void {
    if (!this.#isHoldingCar) return;
    this.#isHoldingCar = false;
    getGame().physicalVehicle.activate();
  }

  #land(): void {
    if (this.#state === STATE.landed) return;
    const game = getGame();
    const { view, inputs } = game;
    this.#state = STATE.landed;
    gsap.killTweensOf(this.distance);
    this.distance.value = UNBOUNDED_RADIUS;
    game.ticker.events.off('tick', this.#update);
    game.viewport.events.off('change', this.#reframe);
    inputs.events.off(START_ACTION, this.#pressKey);

    this.#dropCar();
    view.camera.layers.set(WORLD_LAYER);
    view.overview.amount = 0;
    view.overview.yaw = 0;
    view.overview.pitch = 0;
    view.leaveOverview();
    view.optimalArea.needsUpdate = true;
    view.landingFocus(view.focusPoint.position);
    view.focusPoint.smoothedPosition.copy(view.focusPoint.position);
    view.focusPoint.isTracking = true;
    view.isLanding = false;
    view.focusPoint.magnet.active = true;
    game.audio.init();

    const heldKeys = [...(inputs.actions.get(START_ACTION)?.activeKeys ?? [])];
    inputs.filters.delete(FILTER.intro);
    inputs.filters.add(FILTER.wandering);
    for (const key of heldKeys.filter((held) => DRIVE_KEYS.includes(held))) inputs.start(key);
    game.interactivePoints.recover();
    game.world.finishIntro();
    game.overlay.moveOnTop();
    this.#prompt.finish(tweenSeconds(FADE_SECONDS));
    this.#hooks.onLanded();
  }
}
