import * as THREE from 'three/webgpu';

import type { Events } from '@views/drive/lib/engine/game/events';
import type { Game } from '@views/drive/lib/engine/game/game';
import { peekGame } from '@views/drive/lib/engine/game/gameContext';
import { QUALITY, type QualityLevel } from '@views/drive/lib/engine/game/quality';
import { ShadowMerge } from '@views/drive/lib/engine/game/world/shadowMerge';

interface CasterLimit {
  size: number;
  height: number;
}

interface Extent {
  size: number;
  height: number;
}

interface Caster extends Extent {
  mesh: THREE.Mesh;
}

interface QualitySource {
  level: QualityLevel;
  events: Events<{ change: [QualityLevel] }>;
}

const MIN_CASTER = {
  [QUALITY.high]: { size: 0.35, height: 0.06 },
  [QUALITY.low]: { size: 1.2, height: 0.3 },
} as const satisfies Record<QualityLevel, CasterLimit>;

export const OWNS_SHADOW = 'ownsShadow';

const size = new THREE.Vector3();
const worldBox = new THREE.Box3();

export function isNegligibleCaster({ size: span, height }: Extent, level: QualityLevel): boolean {
  const limit = MIN_CASTER[level];
  return span < limit.size || height < limit.height;
}

function measure(mesh: THREE.Mesh): Extent | null {
  const isMultiInstance = mesh instanceof THREE.InstancedMesh || mesh.count > 1;
  if (isMultiInstance) return null;
  const { geometry } = mesh;
  if (!geometry.attributes.position) return null;
  if (!geometry.boundingBox) geometry.computeBoundingBox();
  const box = geometry.boundingBox;
  if (!box) return null;
  worldBox.copy(box).applyMatrix4(mesh.matrixWorld).getSize(size);
  return { size: Math.max(size.x, size.y, size.z), height: size.y };
}

function collectCasters(root: THREE.Object3D): Caster[] {
  const casters: Caster[] = [];
  root.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    if (!child.castShadow) return;
    if (child.userData[OWNS_SHADOW] === true) return;
    const extent = measure(child);
    if (!extent) return;
    if (isNegligibleCaster(extent, QUALITY.high)) {
      child.castShadow = false;
      child.userData.preventShadow = true;
      return;
    }
    casters.push({ mesh: child, ...extent });
  });
  return casters;
}

function movingVisuals(objects: Game['objects']): THREE.Object3D[] {
  return [...objects.list.values()].flatMap(({ visual, physical }) => {
    const isMoving = visual !== null && physical !== null && physical.type !== 'fixed';
    return isMoving ? [visual.object3D] : [];
  });
}

function mergeFor(castsAtLevel: (mesh: THREE.Mesh) => boolean): ShadowMerge | null {
  const game = peekGame();
  if (!game) return null;
  const { scene, ticker, objects } = game;
  return new ShadowMerge({ scene, ticker, castsAtLevel, movingVisuals: () => movingVisuals(objects) });
}

export function pruneShadowCasters(root: THREE.Object3D, quality: QualitySource): void {
  root.updateMatrixWorld(true);
  const casters = collectCasters(root);
  const extents = new Map(casters.map((caster) => [caster.mesh, caster]));
  const castsAtLevel = (mesh: THREE.Mesh): boolean => {
    const extent = extents.get(mesh);
    return extent !== undefined && !isNegligibleCaster(extent, quality.level);
  };
  const merge = mergeFor(castsAtLevel);
  const apply = (level: QualityLevel): void => {
    for (const caster of casters) caster.mesh.castShadow = !isNegligibleCaster(caster, level);
    merge?.build(casters.filter(({ mesh }) => mesh.castShadow).map(({ mesh }) => mesh));
  };
  apply(quality.level);
  quality.events.on('change', apply);
}
