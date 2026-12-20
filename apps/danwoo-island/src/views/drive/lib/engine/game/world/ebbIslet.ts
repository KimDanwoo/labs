import gsap from 'gsap';
import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { flyFocus } from '@views/drive/lib/engine/game/mapView';
import type { Physical } from '@views/drive/lib/engine/game/physics/physicsTypes';
import { TICK_ORDER } from '@views/drive/lib/engine/game/tickOrder';
import { interactButtons } from '@views/drive/lib/engine/game/world/areas/areaPoint';
import { islandModelMesh } from '@views/drive/lib/engine/game/world/islandModels';
import { EBB_ISLET } from '@views/drive/lib/engine/game/world/layout/islandLayout';
import { ShowerWater } from '@views/drive/lib/engine/game/world/showerWater';
import { buildSnowIslet, marker } from '@views/drive/lib/engine/game/world/snowIslet';

const TIDE_SECONDS = 4;
const SANDBAR = { reach: 6.5, halfWidth: 2.4, halfThickness: 0.3, top: 0.02, sunk: 1.8, shade: '#e3c590' } as const;
const SHOWER = {
  scale: 1.5,
  posts: [-1.45, 1.45].flatMap((x) => [-0.85, 0.85].map((z) => [x, z] as const)),
  postHalf: [0.15, 1.35, 0.15],
  lane: { across: 1.8, along: 1.65 },
} as const;
const VALVE = { height: 1.05, red: '#c65537', pole: '#466766' } as const;
const SOUND = { path: 'sounds/rain/soundjay_rain-on-leaves_main-01.mp3', volume: 0.6, distanceFade: 14 } as const;
const PAN = { seconds: 1.45, hold: 6 } as const;
const ISLET_FACING = Math.PI;

const ground = ([x, z]: readonly [number, number], y = 0): THREE.Vector3 => new THREE.Vector3(x, y, z);

function buildShower(water: ShowerWater): THREE.Vector3 {
  const { objects } = getGame();
  const at = ground(EBB_ISLET.shower);
  const rotation = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2);
  const model = new THREE.Group();
  model.add(islandModelMesh('beachShower', new THREE.Matrix4().makeScale(SHOWER.scale, SHOWER.scale, SHOWER.scale)));
  water.group.scale.setScalar(SHOWER.scale);
  model.add(water.group);
  const [hx, hy, hz] = SHOWER.postHalf.map((half) => half * SHOWER.scale);
  objects.add(
    { model },
    {
      type: 'fixed',
      position: at,
      rotation,
      colliders: SHOWER.posts.map(([x, z]) => ({
        shape: 'cuboid',
        parameters: [hx ?? 0, hy ?? 0, hz ?? 0],
        position: { x: x * SHOWER.scale, y: hy ?? 0, z: z * SHOWER.scale },
      })),
    },
  );
  return at;
}

function buildValve(): THREE.Group {
  const { scene } = getGame();
  const at = ground(EBB_ISLET.valve);
  marker(scene, new THREE.CylinderGeometry(0.16, 0.22, 1.15, 8), {
    shade: VALVE.pole,
    at: [at.x, 0.56, at.z],
  });
  const wheel = new THREE.Group();
  wheel.position.set(at.x, VALVE.height, at.z);
  marker(wheel, new THREE.TorusGeometry(0.42, 0.075, 6, 12), { shade: VALVE.red, at: [0, 0, 0] });
  for (let spoke = 0; spoke < 3; spoke++) {
    const bar = marker(wheel, new THREE.BoxGeometry(0.79, 0.075, 0.09), { shade: VALVE.red, at: [0, 0, 0] });
    bar.rotation.z = (spoke * Math.PI) / 3;
  }
  scene.add(wheel);
  return wheel;
}

function buildSandbar(): { mesh: THREE.Mesh; physical: Physical } {
  const game = getGame();
  const [shoreX, z] = EBB_ISLET.shore;
  const isletX = EBB_ISLET.islet[0] + SANDBAR.reach;
  const length = shoreX - isletX;
  const center = new THREE.Vector3((shoreX + isletX) / 2, SANDBAR.top - SANDBAR.halfThickness, z);
  const geometry = new THREE.BoxGeometry(length, SANDBAR.halfThickness * 2, SANDBAR.halfWidth * 2);
  const mesh = marker(game.scene, geometry, { shade: SANDBAR.shade, at: [center.x, center.y, center.z] });
  mesh.visible = false;
  const physical = game.physics.getPhysical({
    type: 'kinematicPositionBased',
    position: center,
    enabled: false,
    colliders: [{ shape: 'cuboid', parameters: [length / 2, SANDBAR.halfThickness, SANDBAR.halfWidth] }],
  });
  return { mesh, physical };
}

export class EbbIslet {
  readonly #game = getGame();
  readonly #water = new ShowerWater();
  readonly #shower: THREE.Vector3;
  readonly #valve: THREE.Group;
  readonly #sandbar: { mesh: THREE.Mesh; physical: Physical };
  readonly #restY: number;
  #tide = 0;
  #target = 0;
  #returnCamera: gsap.core.Tween | null = null;

  constructor() {
    this.#shower = buildShower(this.#water);
    this.#valve = buildValve();
    this.#sandbar = buildSandbar();
    this.#restY = this.#sandbar.mesh.position.y;
    buildSnowIslet(ground(EBB_ISLET.islet), ISLET_FACING);
    this.#game.interactivePoints.create({
      position: this.#valve.position.clone(),
      text: '밸브 돌리기',
      align: 'right',
      state: 'concealed',
      onInteract: () => this.#turnValve(),
      ...interactButtons({ game: this.#game }),
    });
    this.#registerSound();
    this.#game.ticker.events.on('tick', () => this.#update(), TICK_ORDER.scenery);
  }

  get isOpen(): boolean {
    return this.#target === 1;
  }

  #turnValve(): void {
    this.#target = 1 - this.#target;
    if (this.isOpen) this.#panToIslet();
  }

  #panToIslet(): void {
    const { view, ticker } = this.#game;
    const { focusPoint } = view;
    ticker.wait(1, () => {
      focusPoint.isTracking = false;
      focusPoint.magnet.active = false;
      flyFocus(ground(EBB_ISLET.islet), PAN.seconds);
    });
    this.#returnCamera?.kill();
    this.#returnCamera = gsap.delayedCall(PAN.hold, () => {
      focusPoint.magnet.active = true;
      const isOverview = view.overview.amount > 0;
      if (!isOverview) focusPoint.isTracking = true;
    });
  }

  #registerSound(): void {
    this.#game.audio.register({
      ...SOUND,
      volume: 0,
      autoplay: true,
      loop: true,
      positions: this.#shower,
      onPlaying: (item) => {
        item.volume = this.#water.flow * SOUND.volume;
      },
    });
  }

  #isUnderShower(): boolean {
    const { x, z } = this.#game.physicalVehicle.position;
    const isAlong = Math.abs(x - this.#shower.x) < SHOWER.lane.along;
    const isAcross = Math.abs(z - this.#shower.z) < SHOWER.lane.across;
    return isAlong && isAcross;
  }

  #update(): void {
    const { deltaScaled } = this.#game.ticker;
    this.#water.update({ isRunning: this.#isUnderShower(), delta: deltaScaled });
    const remaining = this.#target - this.#tide;
    if (remaining === 0) return;
    this.#tide += Math.sign(remaining) * Math.min(Math.abs(remaining), deltaScaled / TIDE_SECONDS);
    this.#raiseSandbar(THREE.MathUtils.smoothstep(this.#tide, 0, 1));
  }

  #raiseSandbar(progress: number): void {
    const { mesh, physical } = this.#sandbar;
    this.#valve.rotation.z = progress * Math.PI;
    mesh.visible = progress > 0;
    mesh.position.y = this.#restY - SANDBAR.sunk * (1 - progress);
    const { body } = physical;
    if (!mesh.visible) {
      body.setEnabled(false);
      return;
    }
    if (!body.isEnabled()) {
      body.setTranslation(mesh.position, false);
      body.setEnabled(true);
    }
    body.setNextKinematicTranslation(mesh.position);
  }
}
