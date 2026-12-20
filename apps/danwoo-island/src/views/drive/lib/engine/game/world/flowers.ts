import { alea } from 'seedrandom';
import { color, Fn, hash, instanceIndex, mix, positionLocal, select, step, uv } from 'three/tsl';
import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { MeshDefaultMaterial } from '@views/drive/lib/engine/game/materials/meshDefaultMaterial';
import { dropFromOverviewOnLow } from '@views/drive/lib/engine/game/view/overviewLod';
import { swayOffset, upNormal } from '@views/drive/lib/engine/game/world/floraNodes';
import { blossomGeometry } from '@views/drive/lib/engine/game/world/flowerGeometry';
import { ISLAND_COLORS } from '@views/drive/lib/engine/game/world/islandMaterials';
import { ISLAND_SCATTER, type ScatterPlacement } from '@views/drive/lib/engine/game/world/layout/islandScatter';

const CLUSTER = { count: 3, spread: 2.6, minScale: 0.8, scaleRange: 0.7, tilt: 0.6 } as const;
export const BLOSSOMS = {
  plumeria: ISLAND_COLORS.cream,
  hibiscus: ISLAND_COLORS.coral,
  orchid: ISLAND_COLORS.orchid,
  allamanda: ISLAND_COLORS.sunny,
} as const;
const BLOSSOM_SHARE = { bright: 0.45, allamanda: 0.7, orchid: 0.5 } as const;
const BLOSSOM_SEED = { pale: 7, bright: 13 } as const;
const THROAT = { color: ISLAND_COLORS.mango, from: 0.1, to: 0.55 } as const;
const STEM_COLOR = ISLAND_COLORS.leafDeep;
const WIND_SCALE = 0.6;
const FULL_TURN = Math.PI * 2;

function clusterMatrices(placements: readonly ScatterPlacement[]): THREE.Matrix4[] {
  const random = alea('flowers');
  return placements.flatMap(([x, z]) =>
    Array.from({ length: CLUSTER.count }, () => {
      const object = new THREE.Object3D();
      object.position.set(x + (random() - 0.5) * CLUSTER.spread, 0, z + (random() - 0.5) * CLUSTER.spread);
      object.rotation.set(random() * CLUSTER.tilt, random() * FULL_TURN, 0, 'YXZ');
      object.scale.setScalar(CLUSTER.minScale + random() * CLUSTER.scaleRange);
      object.updateMatrix();
      return object.matrix;
    }),
  );
}

function blossomColor(): THREE.Node<'vec3'> {
  const pale = mix(
    color(BLOSSOMS.plumeria),
    color(BLOSSOMS.allamanda),
    step(BLOSSOM_SHARE.allamanda, hash(instanceIndex.add(BLOSSOM_SEED.pale))),
  );
  const bright = mix(
    color(BLOSSOMS.hibiscus),
    color(BLOSSOMS.orchid),
    step(BLOSSOM_SHARE.orchid, hash(instanceIndex.add(BLOSSOM_SEED.bright))),
  );
  const petal = mix(pale, bright, step(BLOSSOM_SHARE.bright, hash(instanceIndex)));
  const blossom = mix(color(THROAT.color), petal, uv().y.smoothstep(THROAT.from, THROAT.to));
  return select(uv().y.lessThan(0), color(STEM_COLOR), blossom).rgb;
}

export class Flowers {
  constructor(placements: readonly ScatterPlacement[] = ISLAND_SCATTER.flowers) {
    const matrices = clusterMatrices(placements);
    const material = new MeshDefaultMaterial({
      side: THREE.DoubleSide,
      colorNode: blossomColor(),
      normalNode: upNormal(),
      hasWater: false,
      hasLightBounce: false,
    });
    material.positionNode = Fn(() => {
      const weight = uv().y.add(1).clamp(0, 1);
      return positionLocal.add(swayOffset(positionLocal.xz, weight, hash(instanceIndex), WIND_SCALE));
    })();

    const mesh = new THREE.InstancedMesh(blossomGeometry(), material, matrices.length);
    for (const [index, matrix] of matrices.entries()) mesh.setMatrixAt(index, matrix);
    mesh.computeBoundingSphere();
    mesh.name = 'groundFlowers';
    mesh.receiveShadow = true;
    dropFromOverviewOnLow(mesh);
    getGame().scene.add(mesh);
  }
}
