import { color, mix, normalWorld, screenCoordinate, uniform } from 'three/tsl';
import * as THREE from 'three/webgpu';

import type { Area } from '@views/drive/lib/engine/game/world/areas/area';
import { createGhostPose, sampleGhost } from '@views/drive/lib/engine/game/world/areas/circuitGhost';
import { createBoxyVehicle } from '@views/drive/lib/engine/game/world/boxyVehicle';
import { isClearOfVehicleSight } from '@views/drive/lib/engine/game/world/vehicleSeeThrough';
import { MIRRORED_WHEELS, WHEEL_MAX_Y } from '@views/drive/lib/engine/game/world/visualVehicleParts';

const LOOK = { shade: '#5fd9c4', light: '#f4fffb', opacity: 0.55, fadeSpeed: 4 } as const;
const NEAR_PLAYER = { hidden: 3, full: 8 } as const;
const DITHER = { scale: 52.9829189, x: 0.06711056, y: 0.00583715 } as const;

function ghostMaterial(opacity: THREE.UniformNode<'float', number>): THREE.Material {
  const material = new THREE.MeshBasicNodeMaterial();
  material.colorNode = mix(color(LOOK.shade), color(LOOK.light), normalWorld.y.mul(0.5).add(0.5));
  const dither = screenCoordinate.x
    .mul(DITHER.x)
    .add(screenCoordinate.y.mul(DITHER.y))
    .fract()
    .mul(DITHER.scale)
    .fract();
  material.maskNode = isClearOfVehicleSight().and(dither.lessThan(opacity));
  return material;
}

function buildSilhouette(game: Area['game'], material: THREE.Material): THREE.Group {
  const { model } = createBoxyVehicle(game.model('vehicle').scene);
  const chassis = model.getObjectByName('chassis');
  const wheel = model.getObjectByName('wheelContainer');
  const group = new THREE.Group();
  if (chassis) group.add(chassis);
  for (const [index, { basePosition }] of game.physicalVehicle.wheels.items.entries()) {
    if (!wheel) break;
    const container = wheel.clone(true);
    container.position.set(basePosition.x, WHEEL_MAX_Y, basePosition.z);
    if (MIRRORED_WHEELS.has(index)) container.rotation.y = Math.PI;
    group.add(container);
  }
  group.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    child.material = material;
    child.castShadow = false;
    child.receiveShadow = false;
  });
  return group;
}

export class CircuitGhostCar {
  readonly #group: THREE.Group;
  readonly #opacity = uniform(0);
  readonly #pose = createGhostPose();
  #data: readonly number[] | null = null;

  constructor(game: Area['game']) {
    this.#group = buildSilhouette(game, ghostMaterial(this.#opacity));
    this.#group.visible = false;
    game.scene.add(this.#group);
  }

  play(data: readonly number[] | null): void {
    this.#data = data;
    this.#opacity.value = 0;
    this.#group.visible = false;
  }

  stop(): void {
    this.play(null);
  }

  update(time: number, playerPosition: THREE.Vector3, delta: number): void {
    const pose = this.#data ? sampleGhost(this.#data, time, this.#pose) : null;
    this.#group.visible = pose !== null;
    if (!pose) return;
    const { position, quaternion } = pose;
    this.#group.position.set(position.x, position.y, position.z);
    this.#group.quaternion.set(quaternion.x, quaternion.y, quaternion.z, quaternion.w);
    const distance = this.#group.position.distanceTo(playerPosition);
    const visibility = THREE.MathUtils.smoothstep(distance, NEAR_PLAYER.hidden, NEAR_PLAYER.full);
    const target = visibility * LOOK.opacity;
    const eased = this.#opacity.value + (target - this.#opacity.value) * Math.min(1, delta * LOOK.fadeSpeed);
    this.#opacity.value = Math.min(target, eased);
    if (this.#opacity.value <= 0) this.#group.visible = false;
  }
}
