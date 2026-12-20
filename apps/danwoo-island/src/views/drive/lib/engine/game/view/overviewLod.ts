import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { QUALITY, type QualityLevel } from '@views/drive/lib/engine/game/quality';

type RenderObjectFunction = Parameters<THREE.WebGPURenderer['setRenderObjectFunction']>[0];

const MIN_PIXELS = { [QUALITY.high]: 1.5, [QUALITY.low]: 6 } satisfies Record<QualityLevel, number>;
const OVERVIEW_KEEP = 'overviewKeep';
const OVERVIEW_DROP_ON_LOW = 'overviewDropOnLow';
export const OVERVIEW_WIDE = 0.5;

const scale = new THREE.Vector3();
const centre = new THREE.Vector3();

export function keepInOverview(object: THREE.Object3D): void {
  object.userData[OVERVIEW_KEEP] = true;
}

export function dropFromOverviewOnLow(object: THREE.Object3D): void {
  object.userData[OVERVIEW_DROP_ON_LOW] = true;
}

function boundingSphere({ geometry }: THREE.Mesh): THREE.Sphere | null {
  if (!geometry.boundingSphere) geometry.computeBoundingSphere();
  return geometry.boundingSphere;
}

function isLodCandidate(object: THREE.Object3D): object is THREE.Mesh {
  if (!(object instanceof THREE.Mesh)) return false;
  if (object instanceof THREE.InstancedMesh) return false;
  if (!object.frustumCulled) return false;
  return object.userData[OVERVIEW_KEEP] !== true;
}

function isTooSmall(object: THREE.Mesh): boolean {
  const { view, viewport, quality } = getGame();
  const pixelsPerUnit =
    (viewport.height * viewport.pixelRatio) / (2 * Math.tan(THREE.MathUtils.degToRad(view.camera.fov / 2)));
  const sphere = boundingSphere(object);
  if (!sphere) return false;
  const distance = centre.copy(sphere.center).applyMatrix4(object.matrixWorld).distanceTo(view.camera.position);
  scale.setFromMatrixScale(object.matrixWorld);
  const radius = sphere.radius * Math.max(scale.x, scale.y, scale.z);
  const pixels = (2 * radius * pixelsPerUnit) / distance;
  return pixels < MIN_PIXELS[quality.level];
}

function isDroppedOnLow(object: THREE.Object3D): boolean {
  const { view, quality } = getGame();
  const isWideOnLow = quality.level === QUALITY.low && view.overview.amount > OVERVIEW_WIDE;
  return isWideOnLow && object.userData[OVERVIEW_DROP_ON_LOW] === true;
}

function isSkipped(object: THREE.Object3D): boolean {
  if (isDroppedOnLow(object)) return true;
  return isLodCandidate(object) && isTooSmall(object);
}

export function overviewRenderObject(renderer: THREE.WebGPURenderer): RenderObjectFunction {
  const { view } = getGame();
  return (object, ...rest) => {
    const [, camera] = rest;
    const isHidden = camera === view.camera && isSkipped(object);
    if (isHidden) return;
    renderer.renderObject(object, ...rest);
  };
}
