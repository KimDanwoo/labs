import type { Collider } from '@dimforge/rapier3d-compat';
import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { SOLID_QUERY_GROUPS } from '@views/drive/lib/engine/game/physics/physicsTypes';
import type { Pose } from '@views/drive/lib/engine/game/respawnAim';

const FOOTPRINT = { halfLength: 1.9, halfHeight: 0.6, halfWidth: 1.3, lift: 1 } as const;
const RAY_TOP = 40;
const UP = new THREE.Vector3(0, 1, 0);
const DOWN = { x: 0, y: -1, z: 0 } as const;

function groundAt(x: number, z: number): number {
  const { RAPIER, physics, world } = getGame();
  const floor = world.floor?.physical.body.handle;
  const ray = new RAPIER.Ray({ x, y: RAY_TOP, z }, DOWN);
  const isFloor = (collider: Collider): boolean => collider.parent()?.handle === floor;
  const hit = physics.world.castRay(ray, RAY_TOP * 2, true, undefined, undefined, undefined, undefined, isFloor);
  return hit ? RAY_TOP - hit.timeOfImpact : 0;
}

export function isArrivalClear({ x, z, rotation }: Pose): boolean {
  const { RAPIER, physics, physicalVehicle } = getGame();
  const { halfLength, halfHeight, halfWidth, lift } = FOOTPRINT;
  const center = { x, y: groundAt(x, z) + lift, z };
  const turn = new THREE.Quaternion().setFromAxisAngle(UP, rotation);
  const flags = RAPIER.QueryFilterFlags.EXCLUDE_SENSORS;
  const shape = new RAPIER.Cuboid(halfLength, halfHeight, halfWidth);
  const vehicle = physicalVehicle.chassis.physical.body;
  return (
    physics.world.intersectionWithShape(center, turn, shape, flags, SOLID_QUERY_GROUPS, undefined, vehicle) === null
  );
}
