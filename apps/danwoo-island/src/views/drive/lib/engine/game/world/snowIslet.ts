import { uniform } from 'three/tsl';
import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { MeshDefaultMaterial } from '@views/drive/lib/engine/game/materials/meshDefaultMaterial';
import type { ColliderDescription } from '@views/drive/lib/engine/game/physics/physicsTypes';
import { TICK_ORDER } from '@views/drive/lib/engine/game/tickOrder';

const MOUND = {
  sand: { radii: [11.5, 1.6, 6.3], center: -1.25, shade: '#e8cf9c' },
  snow: { radii: [10, 1.5, 5.4], center: -1.02, shade: '#eef4f8' },
} as const;
const PINES = [
  [-7.8, -2.4, 1.05],
  [-5.7, -3.4, 1.35],
  [-3.9, -3.3, 0.78],
  [3.6, 3.7, 0.85],
  [5.5, 3.1, 1.06],
  [8.7, -1.8, 1.25],
  [9.7, -0.9, 0.78],
] as const;
const DRIFTS = [
  [-9.1, -2.6, 2.9, 0.74, 0.97, -0.28],
  [-6.1, -3.8, 3.3, 1.2, 1.05, 0.06],
  [-1.7, -4.3, 2.9, 0.78, 1.12, 0.18],
  [8.3, -2.5, 2.4, 1.08, 1.3, -0.52],
  [10.2, 0.5, 1.75, 0.66, 0.97, 0.52],
  [1.7, 4.45, 2.5, 0.61, 0.95, 0.15],
  [-4, 3.95, 2.8, 0.44, 0.94, -0.12],
] as const;
const TOWER = { x: 6, z: 0.8, scale: 1.45, collider: [2.03, 1.16] } as const;
const STONE = '#978b77';
const LAMP = '#ffd786';
const FLAKES = { count: 275, ceiling: 6.3, spread: [10, 5] } as const;

function shaded(shade: string): THREE.Material {
  if (shade === LAMP) return new THREE.MeshBasicMaterial({ color: shade });
  return new MeshDefaultMaterial({ colorNode: uniform(new THREE.Color(shade)).rgb });
}

export function marker(
  parent: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  { shade, at }: { shade: string; at: readonly [number, number, number] },
): THREE.Mesh {
  const mesh = new THREE.Mesh(geometry, shaded(shade));
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.position.set(...at);
  parent.add(mesh);
  return mesh;
}

function mound(parent: THREE.Group, { radii, center, shade }: (typeof MOUND)[keyof typeof MOUND]): THREE.Mesh {
  const geometry = new THREE.SphereGeometry(1, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2);
  const [x, y, z] = radii;
  geometry.scale(x, y, z);
  return marker(parent, geometry, { shade, at: [0, center, 0] });
}

function pines(parent: THREE.Group, isSnow: boolean): void {
  const material = shaded(isSnow ? '#ecf3f4' : '#40635e');
  const mesh = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 7), material, PINES.length * 3);
  const object = new THREE.Object3D();
  for (const [index, [x, z, size]] of PINES.entries()) {
    for (let layer = 0; layer < 3; layer++) {
      const radius = (1 - 0.23 * layer) * size;
      const scale = isSnow ? 0.83 : 1;
      object.position.set(x, (0.92 + layer * 0.72 + (isSnow ? 0.18 : 0)) * size, z);
      object.rotation.y = index + layer * 0.34;
      object.scale.set(radius * scale, (1.7 - layer * 0.19) * size * scale, radius * scale);
      object.updateMatrix();
      mesh.setMatrixAt(index * 3 + layer, object.matrix);
    }
  }
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
}

function drifts(parent: THREE.Group): ColliderDescription[] {
  const layer = (shade: string): THREE.InstancedMesh => {
    const mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), shaded(shade), DRIFTS.length);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const ice = layer('#91bdcb');
  const cap = layer('#f6f9fd');
  const object = new THREE.Object3D();
  const hull = new THREE.IcosahedronGeometry(1, 1);
  parent.updateMatrixWorld();
  return DRIFTS.map(([x, z, width, height, depth, angle], index) => {
    object.position.set(x, -0.16, z);
    object.rotation.y = angle;
    object.scale.set(width, height, depth);
    object.updateMatrix();
    ice.setMatrixAt(index, object.matrix);
    object.position.y = height * 0.25;
    object.scale.set(width * 1.07, height * 0.79, depth * 1.04);
    object.updateMatrix();
    cap.setMatrixAt(index, object.matrix);
    const points = hull.clone().applyMatrix4(object.matrix).applyMatrix4(parent.matrixWorld);
    const collider: ColliderDescription = {
      shape: 'hull',
      parameters: [new Float32Array(points.getAttribute('position').array)],
    };
    points.dispose();
    return collider;
  });
}

function tower(parent: THREE.Group): void {
  const group = new THREE.Group();
  group.position.set(TOWER.x, 0, TOWER.z);
  group.scale.setScalar(TOWER.scale);
  parent.add(group);
  const part = (geometry: THREE.BufferGeometry, shade: string, at: readonly [number, number, number]): THREE.Mesh =>
    marker(group, geometry, { shade, at });
  part(new THREE.CylinderGeometry(0.93, 1.25, 0.3, 10), STONE, [0, 0.15, 0]);
  part(new THREE.CylinderGeometry(0.55, 0.84, 2.55, 10), '#f5e4bd', [0, 1.55, 0]);
  part(new THREE.CylinderGeometry(0.69, 0.74, 0.54, 10), '#c96248', [0, 1.5, 0]);
  part(new THREE.CylinderGeometry(0.49, 0.55, 0.48, 8), LAMP, [0, 3.04, 0]);
  part(new THREE.CylinderGeometry(0.72, 0.65, 0.13, 10), '#415958', [0, 2.82, 0]);
  for (let post = 0; post < 6; post++) {
    const angle = (post * Math.PI) / 3;
    part(new THREE.CylinderGeometry(0.038, 0.038, 0.48, 5), '#476765', [
      0.51 * Math.cos(angle),
      3.08,
      0.51 * Math.sin(angle),
    ]);
  }
  part(new THREE.CylinderGeometry(0.07, 0.09, 0.26, 6), STONE, [0, 3.88, 0]);
  part(new THREE.ConeGeometry(0.78, 0.52, 8), '#3b6464', [0, 3.54, 0]);
}

function moundCollider(mesh: THREE.Mesh): ColliderDescription {
  mesh.updateMatrixWorld();
  const points = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
  const collider: ColliderDescription = {
    shape: 'hull',
    parameters: [new Float32Array(points.getAttribute('position').array)],
  };
  points.dispose();
  return collider;
}

function snowfall(parent: THREE.Group): void {
  const game = getGame();
  const [spreadX, spreadZ] = FLAKES.spread;
  const snow = new THREE.InstancedMesh(
    new THREE.OctahedronGeometry(1),
    new THREE.MeshBasicMaterial({ color: '#f9fcff' }),
    FLAKES.count,
  );
  snow.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, FLAKES.ceiling / 2, 0), spreadX + 2);
  snow.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  parent.add(snow);
  const seeds = Array.from({ length: FLAKES.count }, () => {
    const angle = Math.random() * Math.PI * 2;
    const radius = Math.sqrt(Math.random()) * 0.96;
    return {
      x: Math.cos(angle) * radius * spreadX,
      z: Math.sin(angle) * radius * spreadZ,
      phase: Math.random() * FLAKES.ceiling,
      speed: 0.52 + Math.random() * 0.51,
      size: 0.033 + Math.random() ** 2 * 0.085,
    };
  });
  const transform = new THREE.Matrix4();
  game.ticker.events.on(
    'tick',
    () => {
      const focus = game.view.optimalArea;
      const distance = Math.hypot(focus.position.x - parent.position.x, focus.position.z - parent.position.z);
      snow.visible = distance < focus.radius + spreadX;
      if (!snow.visible) return;
      const time = game.ticker.elapsedScaled;
      for (const [index, seed] of seeds.entries()) {
        const height = FLAKES.ceiling - ((time * seed.speed + seed.phase) % FLAKES.ceiling);
        const size = seed.size * Math.min(1, height * 3, (FLAKES.ceiling - height) * 3);
        transform
          .makeScale(size, size, size)
          .setPosition(
            seed.x + 0.24 * Math.sin(time + seed.phase),
            height,
            seed.z + 0.13 * Math.cos(time * 0.7 + index),
          );
        snow.setMatrixAt(index, transform);
      }
      snow.instanceMatrix.needsUpdate = true;
    },
    TICK_ORDER.area,
  );
}

export function buildSnowIslet(center: THREE.Vector3, rotation: number): void {
  const game = getGame();
  const islet = new THREE.Group();
  islet.position.copy(center);
  islet.rotation.y = rotation;
  game.scene.add(islet);
  islet.updateMatrixWorld();
  const sand = mound(islet, MOUND.sand);
  mound(islet, MOUND.snow);
  pines(islet, false);
  pines(islet, true);
  tower(islet);
  snowfall(islet);
  const towerAt = new THREE.Vector3(TOWER.x, 0, TOWER.z).applyMatrix4(islet.matrixWorld);
  const [halfHeight, radius] = TOWER.collider;
  game.physics.getPhysical({
    type: 'fixed',
    colliders: [
      moundCollider(sand),
      ...drifts(islet),
      { shape: 'cylinder', parameters: [halfHeight, radius], position: { x: towerAt.x, y: halfHeight, z: towerAt.z } },
    ],
  });
}
