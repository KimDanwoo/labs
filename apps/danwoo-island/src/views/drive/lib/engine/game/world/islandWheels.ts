import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as THREE from 'three/webgpu';

import { TAU } from '@views/drive/lib/engine/game/utilities/maths';
import { shadedMesh } from '@views/drive/lib/engine/game/world/boxyVehicleParts';

const TIRE = { radius: 0.4, width: 0.46, sides: 18, shade: '#2c3438' } as const;
const TREAD = { count: 12, size: [0.13, 0.07, 0.5], radius: 0.41 } as const;
const HUB = { radius: 0.24, depth: 0.06, sides: 14, face: -0.26 } as const;
const CAP = { radius: 0.08, depth: 0.05, face: -0.3 } as const;
const SPRING = { size: [0.12, 1, 0.12], y: 0.45, shade: '#9aa8ae' } as const;
const PAINT_MATERIAL = 'redGradient';

function disc(radius: number, depth: number, sides: number, z: number): THREE.BufferGeometry {
  return new THREE.CylinderGeometry(radius, radius, depth, sides).rotateX(TAU / 4).translate(0, 0, z);
}

function tireGeometry(): THREE.BufferGeometry {
  const [length, height, width] = TREAD.size;
  const treads = Array.from({ length: TREAD.count }, (_, index) =>
    new THREE.BoxGeometry(length, height, width).translate(0, TREAD.radius, 0).rotateZ((index / TREAD.count) * TAU),
  );
  const pieces = [disc(TIRE.radius, TIRE.width, TIRE.sides, 0), disc(CAP.radius, CAP.depth, HUB.sides, CAP.face)];
  return mergeGeometries([...pieces, ...treads].map((piece) => piece.toNonIndexed()));
}

function named<T extends THREE.Object3D>(object: T, name: string): T {
  object.name = name;
  return object;
}

export function createVehicleBase(): THREE.Group {
  const tire = named(shadedMesh(tireGeometry(), TIRE.shade), 'wheel');
  const hub = named(
    new THREE.Mesh(
      disc(HUB.radius, HUB.depth, HUB.sides, HUB.face),
      new THREE.MeshBasicMaterial({ name: PAINT_MATERIAL }),
    ),
    'wheelPainted',
  );
  const [width, height, depth] = SPRING.size;
  const spring = named(
    shadedMesh(new THREE.BoxGeometry(width, height, depth).translate(0, height / 2, 0), SPRING.shade),
    'wheelSuspension',
  );
  spring.position.y = SPRING.y;
  const cylinder = named(new THREE.Group(), 'wheelCylinder').add(tire, hub);
  const container = named(new THREE.Group(), 'wheelContainer').add(cylinder, spring);
  return named(new THREE.Group(), 'islandVehicleBase').add(container);
}
