import gsap from 'gsap';
import type * as THREE from 'three/webgpu';

import type { InteractivePoint } from '@views/drive/lib/engine/game/interactivePoint';
import { objectOf, type WorldObject } from '@views/drive/lib/engine/game/objectColliders';
import { Player } from '@views/drive/lib/engine/game/player';
import { Area } from '@views/drive/lib/engine/game/world/areas/area';
import { CircuitCheckpoints } from '@views/drive/lib/engine/game/world/areas/circuitCheckpoints';
import {
  APPLAUSE_DELAY,
  BOUNDS_THRESHOLD,
  type CircuitSounds,
  COUNT_MODE,
  type CountMode,
  DRIVING_FILTER,
  FINISH_DELAY,
  type Obstacle,
  PHASE_TIMEOUT,
  RACE_OUTCOME,
  type RaceOutcome,
  RESPAWN_UNLOCK_DELAY,
} from '@views/drive/lib/engine/game/world/areas/circuitConfig';
import { CircuitLights } from '@views/drive/lib/engine/game/world/areas/circuitLights';
import {
  CIRCUIT_STATE,
  type CircuitState,
  isRaceLive,
  isRaceOn,
  nextState,
  RACE_ACTION,
  type RaceAction,
} from '@views/drive/lib/engine/game/world/areas/circuitRaceState';
import {
  createRaceWorld,
  enterRaceWorld,
  freezeVehicle,
  type FrozenVehicle,
  leaveRaceWorld,
  type RaceWorld,
  respawnPose,
  setDrivingFilter,
  thawVehicle,
} from '@views/drive/lib/engine/game/world/areas/circuitRaceWorld';
import { listenResetAction } from '@views/drive/lib/engine/game/world/areas/circuitReset';
import { CircuitRun, type RaceResult } from '@views/drive/lib/engine/game/world/areas/circuitRun';
import {
  createObstacles,
  createStartPoint,
  popPodiumConfetti,
  rebuildCircuitModel,
  registerCircuitSounds,
  showPodium,
  swayObstacles,
  waveBanners,
} from '@views/drive/lib/engine/game/world/areas/circuitSetup';
import {
  bindEndModal,
  createCourseSign,
  sharpenBrandTexture,
} from '@views/drive/lib/engine/game/world/areas/circuitUi';

export class CircuitArea extends Area {
  readonly course: CircuitCheckpoints;
  readonly run: CircuitRun;
  #state: CircuitState = CIRCUIT_STATE.pending;
  #epoch = 0;
  #deadline = 0;
  #isPhaseSettled = true;
  #isPaused = false;
  #frozen: { vehicle: FrozenVehicle; epoch: number } | null = null;
  #result: RaceResult | null = null;
  #isOutOfBounds = false;
  readonly #sounds: CircuitSounds;
  readonly #lights: CircuitLights;
  readonly #resettables: WorldObject[];
  readonly #obstacles: Obstacle[];
  readonly #race: RaceWorld;
  readonly #startPoint: InteractivePoint;
  readonly #banners: THREE.Object3D[];
  readonly #showResult: (result: RaceResult) => void;
  readonly #showBest: (best: number | null) => void;
  readonly #cancelHold: () => void;

  constructor(model: THREE.Object3D) {
    super(model);
    this.#sounds = registerCircuitSounds(this);
    this.requireReference('timer').visible = false;
    this.course = new CircuitCheckpoints(this, this.#references('checkpoints'), this.#sounds, (...reach) =>
      this.#onReach(...reach),
    );
    this.run = new CircuitRun(this.game, this.course.count);
    this.#lights = new CircuitLights(this.game, this.requireReference('startingLights'), this.#sounds, (label, kind) =>
      this.run.hud.count(label, kind),
    );
    this.#resettables = this.#references('objects').map(objectOf);
    this.#obstacles = createObstacles(this.#references('obstacles'));
    this.#startPoint = createStartPoint(this, () => this.restart());
    this.#cancelHold = listenResetAction(this.game, this.run.hud, {
      isRacing: () => this.#isAdvancing,
      onCheckpoint: () => this.respawn(),
      onRestart: () => this.restart(),
    });
    this.#banners = this.#references('banners');
    this.#race = createRaceWorld(this, {
      isRacing: () => this.isRacing,
      onRestart: () => this.restart(),
      onAbort: () => this.#endRace(RACE_OUTCOME.aborted),
      onClearBest: () => this.#clearBest(),
    });
    this.#showBest = createCourseSign(this, this.course.count, () => this.#resetObjects());
    this.#showBest(this.run.bestTime);
    this.#showResult = bindEndModal(this, () => this.restart());
    sharpenBrandTexture(this);
  }

  override setObjects(): void {
    rebuildCircuitModel(this.model);
    super.setObjects();
  }

  get state(): CircuitState {
    return this.#state;
  }

  get isRacing(): boolean {
    return isRaceOn(this.#state);
  }

  get isPaused(): boolean {
    return this.#isPaused;
  }

  get #isAdvancing(): boolean {
    return this.#state === CIRCUIT_STATE.running && !this.#isPaused;
  }

  #references(name: string): THREE.Object3D[] {
    return this.references.items.get(name) ?? [];
  }

  #resetObjects(): void {
    for (const object of this.#resettables) this.game.objects.resetObject(object);
  }

  #clearBest(): void {
    this.run.clearBest();
    this.#showBest(null);
  }

  #move(action: RaceAction): boolean {
    const next = nextState(this.#state, action);
    if (!next) return false;
    this.#state = next;
    this.#epoch += 1;
    return true;
  }

  #openPhase(timeout: number): number {
    this.#isPhaseSettled = false;
    this.#deadline = this.game.ticker.elapsed + timeout;
    return this.#epoch;
  }

  respawn(): void {
    if (!this.#isAdvancing) return;
    const { player, overlay, physicalVehicle } = this.game;
    const epoch = this.#epoch;
    player.state = Player.STATE_LOCKED;
    physicalVehicle.deactivate();
    const { position, rotation } = respawnPose(this.course.last, this.#race.start);
    overlay.show(() => {
      overlay.hide();
      const isStale = epoch !== this.#epoch;
      if (!isStale) physicalVehicle.moveTo(position, rotation);
      this.#frozen = null;
      if (!this.#isPaused) thawVehicle(this.game, null);
      if (isStale) return;
      gsap.delayedCall(RESPAWN_UNLOCK_DELAY, () => {
        if (epoch === this.#epoch) player.state = Player.STATE_DEFAULT;
      });
    });
  }

  restart(): void {
    if (this.#state === CIRCUIT_STATE.pending) this.#startFromIsland();
    else this.#restartOnTrack();
  }

  #startFromIsland(): void {
    if (!this.#move(RACE_ACTION.start)) return;
    if (this.frustum) this.frustum.alwaysVisible = true;
    this.#startPoint.hide();
    const { player, overlay } = this.game;
    player.state = Player.STATE_LOCKED;
    setDrivingFilter(this.game, DRIVING_FILTER.racing);
    const epoch = this.#openPhase(PHASE_TIMEOUT.starting);
    overlay.show(() => {
      if (epoch === this.#epoch) this.#prepareRace();
      overlay.hide(() => {
        if (epoch === this.#epoch) this.#finishStarting();
      });
    });
  }

  #restartOnTrack(): void {
    if (!this.#move(RACE_ACTION.restart)) return;
    this.#cancelHold();
    this.#prepareRace();
    this.#countIn(COUNT_MODE.quick);
  }

  #prepareRace(): void {
    this.#isPhaseSettled = true;
    this.#lights.reset();
    this.course.reset();
    this.#resetObjects();
    enterRaceWorld(this.game, this.#race);
    this.run.prepare();
  }

  #finishStarting(): void {
    if (!this.#isPhaseSettled) this.#prepareRace();
    if (this.#move(RACE_ACTION.counted)) this.#countIn(COUNT_MODE.full);
  }

  #countIn(mode: CountMode): void {
    const epoch = this.#epoch;
    this.game.player.state = Player.STATE_LOCKED;
    this.#lights.start(mode, () => {
      if (epoch === this.#epoch) this.#go();
    });
  }

  #go(): void {
    if (!this.#move(RACE_ACTION.go)) return;
    this.game.player.state = Player.STATE_DEFAULT;
    this.#isOutOfBounds = false;
    this.run.start();
  }

  #endRace(outcome: RaceOutcome): void {
    const isFinished = outcome === RACE_OUTCOME.finished;
    if (!this.#move(isFinished ? RACE_ACTION.finish : RACE_ACTION.abort)) return;
    this.#cancelHold();
    this.#lights.reset();
    this.course.clearTarget();
    this.#result = isFinished ? this.run.finish() : null;
    if (!isFinished) this.run.halt();
    if (this.#result) this.#sounds.finish.play();

    const { overlay } = this.game;
    const epoch = this.#openPhase(PHASE_TIMEOUT.ending);
    gsap.delayedCall(FINISH_DELAY[outcome], () => {
      if (epoch !== this.#epoch) return;
      overlay.show(() => {
        if (epoch === this.#epoch) this.#returnToIsland();
        overlay.hide(() => {
          if (epoch === this.#epoch) this.#finishEnding();
        });
      });
    });
  }

  #returnToIsland(): void {
    this.#isPhaseSettled = true;
    this.#startPoint.show();
    leaveRaceWorld(this.game, this.#race);
    this.course.hideDoors();
    this.run.stop();
    const result = this.#result;
    if (!result) return;
    this.#showResult(result);
    this.#showBest(this.run.bestTime);
    showPodium(this.game, this.#race.podium);
    if (result.isNewBest) gsap.delayedCall(APPLAUSE_DELAY, () => this.#sounds.applause.play());
  }

  #finishEnding(): void {
    if (!this.#isPhaseSettled) this.#returnToIsland();
    if (!this.#move(RACE_ACTION.returned)) return;
    if (this.frustum) this.frustum.alwaysVisible = false;
    setDrivingFilter(this.game, DRIVING_FILTER.wandering);
    if (this.#result) this.#showResultSheet();
    this.#result = null;
  }

  #showResultSheet(): void {
    this.game.modals.open('circuit-end');
    popPodiumConfetti(this.game, this.#race.podium);
  }

  #watchPhase(): void {
    if (this.game.ticker.elapsed < this.#deadline) return;
    if (this.#state === CIRCUIT_STATE.starting) this.#finishStarting();
    if (this.#state === CIRCUIT_STATE.ending) this.#finishEnding();
  }

  #syncPause(): void {
    const shouldPause = isRaceLive(this.#state) && !this.game.inputs.filters.has(DRIVING_FILTER.racing);
    if (shouldPause === this.#isPaused) return;
    this.#isPaused = shouldPause;
    this.#lights.setPaused(shouldPause);
    if (shouldPause) {
      this.#cancelHold();
      this.#frozen = { vehicle: freezeVehicle(this.game), epoch: this.#epoch };
      return;
    }
    const frozen = this.#frozen;
    this.#frozen = null;
    thawVehicle(this.game, frozen?.epoch === this.#epoch ? frozen.vehicle : null);
  }

  #onReach(reachedCount: number, isLapComplete: boolean, time: number): void {
    this.run.reach(reachedCount, isLapComplete, time);
    if (isLapComplete) this.#endRace(RACE_OUTCOME.finished);
  }

  #updateRace(): void {
    const { player, ticker, time } = this.game;
    const { clock } = this.run;
    clock.advance(ticker.deltaScaled, time.defaultScale);
    this.course.detect(player.position2, clock);
    if (this.#state !== CIRCUIT_STATE.running) return;
    this.run.update(this.course.target?.position ?? null);
    swayObstacles(this.#obstacles, clock.elapsed);

    const isOut = player.position.y < BOUNDS_THRESHOLD;
    const hasJustLeftTrack = isOut && !this.#isOutOfBounds;
    if (hasJustLeftTrack) this.respawn();
    this.#isOutOfBounds = isOut;
  }

  override update(): void {
    this.#watchPhase();
    this.#syncPause();
    if (this.#isAdvancing) this.#updateRace();
    waveBanners(this.#banners, this.game.wind.localTime.value);
  }
}
