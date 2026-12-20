import * as THREE from 'three/webgpu';

const TOLERANCE = 1e-4;
const NAME_DEPTH = 3;

const composed = new THREE.Matrix4();

type IsMoved = (object: THREE.Object3D) => boolean;

export function freezeMatrices(
  root: THREE.Object3D,
  isMovedByCode: IsMoved,
  frozen: THREE.Object3D[] = [],
): THREE.Object3D[] {
  if (isMovedByCode(root)) return frozen;
  root.updateMatrix();
  root.matrixAutoUpdate = false;
  frozen.push(root);
  for (const child of root.children) freezeMatrices(child, isMovedByCode, frozen);
  return frozen;
}

function hasMoved(object: THREE.Object3D): boolean {
  if (object.matrixAutoUpdate) return false;
  composed.compose(object.position, object.quaternion, object.scale);
  return composed.elements.some((value, index) => Math.abs(value - (object.matrix.elements[index] ?? 0)) > TOLERANCE);
}

export function findMovedStatic(frozen: readonly THREE.Object3D[]): THREE.Object3D[] {
  return frozen.filter(hasMoved);
}

export function describeObject(object: THREE.Object3D): string {
  const names: string[] = [];
  for (let node: THREE.Object3D | null = object; node && names.length < NAME_DEPTH; node = node.parent) {
    names.push(node.name || node.type);
  }
  return names.join(' < ');
}
