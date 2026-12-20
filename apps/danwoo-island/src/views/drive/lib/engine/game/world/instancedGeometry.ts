import * as THREE from 'three/webgpu';

export function withInstanced(
  geometry: THREE.BufferGeometry,
  name: string,
  attribute: THREE.InstancedBufferAttribute,
): THREE.BufferGeometry {
  const own = new THREE.BufferGeometry();
  own.setIndex(geometry.index);
  for (const [key, shared] of Object.entries(geometry.attributes)) own.setAttribute(key, shared);
  own.setAttribute(name, attribute);
  own.boundingBox = geometry.boundingBox;
  own.boundingSphere = geometry.boundingSphere;
  return own;
}
