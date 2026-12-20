import gsap from 'gsap';
import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { INPUT_MODE } from '@views/drive/lib/engine/game/inputs/inputTypes';
import {
  ACTIONS,
  DIE_RESPAWN_DELAY,
  FLY_CATEGORY,
  numberOrZero,
  UNSTUCK_DELAY,
  WHEEL_COUNT,
  type PlayerSounds,
} from '@views/drive/lib/engine/game/playerConfig';
import { readNipple, syncAfterPhysics } from '@views/drive/lib/engine/game/playerControls';
import { registerDrivingSounds, registerPlayerSounds } from '@views/drive/lib/engine/game/playerSounds';
import { TICK_ORDER } from '@views/drive/lib/engine/game/tickOrder';

export class Player {
  static readonly STATE_DEFAULT = 1;
  static readonly STATE_LOCKED = 2;

  state: number = Player.STATE_DEFAULT;
  accelerating = 0;
  steering = 0;
  boosting = 0;
  braking = 0;
  readonly position: THREE.Vector3;
  readonly basePosition: THREE.Vector3;
  readonly position2: THREE.Vector2;
  rotationY = 0;
  readonly sounds: PlayerSounds;
  #unstuckDelay: gsap.core.Tween | null = null;
  #respawnSequence = 0;

  constructor() {
    const game = getGame();
    const respawn = game.respawns.getDefault();
    this.position = respawn.position.clone();
    this.basePosition = this.position.clone();
    this.position2 = new THREE.Vector2(this.position.x, this.position.z);

    this.sounds = registerPlayerSounds();
    registerDrivingSounds(this);
    this.#bindInputs();
    this.#bindUnstuck();

    const { initialState } = game.physicalVehicle.chassis.physical;
    initialState.position.x = respawn.position.x;
    initialState.position.y = respawn.position.y;
    initialState.position.z = respawn.position.z;
    game.physicalVehicle.moveTo(respawn.position, respawn.rotation);

    game.ticker.events.on('tick', () => this.#updatePrePhysics(), TICK_ORDER.playerPrePhysics);
    game.ticker.events.on('tick', () => syncAfterPhysics(this), TICK_ORDER.playerPostPhysics);
  }

  #bindInputs(): void {
    const { inputs } = getGame();
    inputs.addActions(ACTIONS);

    inputs.events.on('respawn', (action) => {
      const shouldRespawn = this.state === Player.STATE_DEFAULT && action.active;
      if (shouldRespawn) this.respawn();
    });
    inputs.events.on('fly', (action) => {
      if (action.active) this.#toggleFlight();
    });
    inputs.tripleTap.events.on('triple', () => this.#toggleFlightByTouch());
  }

  #toggleFlight(): void {
    if (this.state !== Player.STATE_DEFAULT) return;
    getGame().physicalVehicle.flight.toggle();
  }

  #toggleFlightByTouch(): void {
    const { inputs } = getGame();
    const canFly = inputs.mode === INPUT_MODE.touch && inputs.filters.has(FLY_CATEGORY);
    if (canFly) this.#toggleFlight();
  }

  #isActive(name: string): boolean {
    return getGame().inputs.actions.get(name)?.active ?? false;
  }

  #bindUnstuck(): void {
    const { physicalVehicle, inputs } = getGame();
    physicalVehicle.events.on('rightSideUp', () => this.#unstuckDelay?.kill());
    physicalVehicle.events.on('upsideDown', () => {
      this.#unstuckDelay?.kill();
      this.#scheduleFlipCheck();
    });
    physicalVehicle.events.on('stuck', () => inputs.interactiveButtons.addItems(['unstuck']));
    physicalVehicle.events.on('unstuck', () => inputs.interactiveButtons.removeItems(['unstuck']));
    inputs.interactiveButtons.events.on('unstuck', () => {
      inputs.interactiveButtons.removeItems(['unstuck']);
      this.respawn();
    });
  }

  #scheduleFlipCheck(): void {
    this.#unstuckDelay = gsap.delayedCall(UNSTUCK_DELAY, () => {
      this.#unstuckDelay = null;
      const { physicalVehicle } = getGame();
      if (this.state !== Player.STATE_DEFAULT) return;
      if (!physicalVehicle.upsideDown.active) return;
      physicalVehicle.flip.jump();
      this.sounds.suspensions.play(WHEEL_COUNT);
      this.#scheduleFlipCheck();
    });
  }

  get respawnSequence(): number {
    return this.#respawnSequence;
  }

  respawn(respawnName?: string | null, callback?: () => void): void {
    const game = getGame();
    this.#respawnSequence += 1;
    if (game.has('world')) game.world.areas?.projects?.close();
    if (respawnName) game.audio.preloadAround(game.respawns.getArrival(respawnName).position);
    game.overlay.show(() => {
      callback?.();
      const respawn = respawnName ? game.respawns.getArrival(respawnName) : game.respawns.getClosest(this.position);
      game.physicalVehicle.moveTo(respawn.position, respawn.rotation);
      this.state = Player.STATE_DEFAULT;
      game.overlay.hide();
    });
  }

  die(): void {
    this.state = Player.STATE_LOCKED;
    gsap.delayedCall(DIE_RESPAWN_DELAY, () => {
      this.respawn(null, () => {
        this.state = Player.STATE_DEFAULT;
      });
    });
  }

  #updatePrePhysics(): void {
    this.accelerating = 0;
    this.steering = 0;
    this.boosting = 0;
    this.braking = 0;
    if (this.state !== Player.STATE_DEFAULT) return;

    this.#readThrottleInputs();
    this.#readSteeringInputs();
    const nipple = readNipple();
    if (nipple) ({ accelerating: this.accelerating, steering: this.steering } = nipple);
  }

  #readThrottleInputs(): void {
    const { inputs } = getGame();
    const forward = inputs.actions.get('forward');
    const backward = inputs.actions.get('backward');
    if (forward?.active) this.accelerating += numberOrZero(forward.value);
    if (backward?.active) this.accelerating -= numberOrZero(backward.value);
    if (this.#isActive('boost')) this.boosting = 1;
    if (!this.#isActive('brake')) return;
    this.braking = 1;
    const isFlying = getGame().physicalVehicle.flight.isActive;
    if (!isFlying) this.accelerating = 0;
  }

  #readSteeringInputs(): void {
    if (this.#isActive('right')) this.steering -= 1;
    if (this.#isActive('left')) this.steering += 1;

    const leftStick = getGame().inputs.gamepad.joysticks.left;
    const shouldUseStick = this.steering === 0 && leftStick.active;
    if (shouldUseStick) this.steering = -leftStick.safeX;
  }
}
