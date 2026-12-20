import gsap from 'gsap';
import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import type { WorldObject } from '@views/drive/lib/engine/game/objectColliders';
import { TAU } from '@views/drive/lib/engine/game/utilities/maths';
import { createParts } from '@views/drive/lib/engine/game/world/islandGeometry';
import { beachBall } from '@views/drive/lib/engine/game/world/villageToys';

const SEQUENCE: readonly (readonly string[])[] = [
  ['ArrowUp', 'KeyW'],
  ['ArrowUp', 'KeyW'],
  ['ArrowDown', 'KeyS'],
  ['ArrowDown', 'KeyS'],
  ['ArrowLeft', 'KeyA'],
  ['ArrowRight', 'KeyD'],
  ['ArrowLeft', 'KeyA'],
  ['ArrowRight', 'KeyD'],
  ['KeyB'],
  ['KeyQ', 'KeyA'],
];
const CONFETTI_OFFSETS = [new THREE.Vector3(), new THREE.Vector3(1, -1, 1.5), new THREE.Vector3(1, -1, -1.5)];
const BALLS = {
  count: 12,
  radius: 0.42,
  ring: 1.9,
  drop: [2.6, 1.4],
  outward: [1.5, 3],
  upward: [4, 3.5],
  spin: 6,
  lifetime: 14,
  shrink: 0.6,
  hidden: [0, -40, 0],
  mass: 0.05,
  restitution: 0.8,
  friction: 0.3,
  linearDamping: 0.4,
  angularDamping: 0.4,
} as const;

const between = ([from, range]: readonly [number, number]): number => from + Math.random() * range;

function createBall(): WorldObject {
  const parts = createParts();
  beachBall(parts, {
    isTube: false,
    size: new THREE.Vector3().setScalar(BALLS.radius * 2),
    radius: BALLS.radius,
    height: BALLS.radius * 2,
    matrix: new THREE.Matrix4(),
  });
  const [x, y, z] = BALLS.hidden;
  const object = getGame().objects.add(
    { model: parts.build() },
    {
      type: 'dynamic',
      position: new THREE.Vector3(x, y, z),
      enabled: false,
      mass: BALLS.mass,
      restitution: BALLS.restitution,
      friction: BALLS.friction,
      linearDamping: BALLS.linearDamping,
      angularDamping: BALLS.angularDamping,
      colliders: [{ shape: 'ball', parameters: [BALLS.radius], category: 'object' }],
    },
  );
  object.visual?.object3D.removeFromParent();
  return object;
}

export class KonamiCode {
  #index = 0;
  #balls: WorldObject[] | null = null;
  #cleanUp: gsap.core.Tween | null = null;

  constructor() {
    document.addEventListener('keydown', (event) => this.#advance(event.code));
  }

  #advance(code: string): void {
    const isExpected = SEQUENCE[this.#index]?.includes(code) ?? false;
    this.#index = isExpected ? this.#index + 1 : 0;
    if (this.#index < SEQUENCE.length) return;
    this.#index = 0;
    this.activate();
  }

  activate(): void {
    const game = getGame();
    const origin = game.player.position;
    this.#balls ??= Array.from({ length: BALLS.count }, createBall);
    for (const [index, ball] of this.#balls.entries()) this.#launch(ball, origin, (index / BALLS.count) * TAU);
    for (const offset of CONFETTI_OFFSETS) game.world.confetti?.pop(origin.clone().add(offset));
    this.#cleanUp?.kill();
    this.#cleanUp = gsap.delayedCall(BALLS.lifetime, () => this.#putAway());
  }

  #launch(ball: WorldObject, origin: THREE.Vector3, angle: number): void {
    const body = ball.physical?.body;
    const visual = ball.visual?.object3D;
    if (!body) return;
    if (!visual) return;
    const direction = new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle));
    const outward = between(BALLS.outward);
    gsap.killTweensOf(visual.scale);
    visual.scale.setScalar(1);
    getGame().objects.enable(ball);
    body.setTranslation(
      origin
        .clone()
        .addScaledVector(direction, BALLS.ring)
        .setY(origin.y + between(BALLS.drop)),
      true,
    );
    body.setLinvel({ x: direction.x * outward, y: between(BALLS.upward), z: direction.z * outward }, true);
    body.setAngvel({ x: direction.z * BALLS.spin, y: 0, z: -direction.x * BALLS.spin }, true);
  }

  #putAway(): void {
    const { objects } = getGame();
    for (const ball of this.#balls ?? []) {
      const scale = ball.visual?.object3D.scale;
      if (!scale) continue;
      gsap.to(scale, {
        x: 0,
        y: 0,
        z: 0,
        duration: BALLS.shrink,
        ease: 'back.in(2)',
        onComplete: () => objects.disable(ball),
      });
    }
  }
}
