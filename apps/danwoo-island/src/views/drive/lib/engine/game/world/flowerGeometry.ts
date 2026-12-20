import * as THREE from 'three/webgpu';

export const BLOSSOM = { petals: 5, trianglesPerPetal: 2 } as const;
const SHAPE = { radius: 0.15, height: 0.24, cup: 0.4, shoulder: 0.78, shoulderLift: 0.24, spread: 0.6 } as const;
const STEM_HALF_WIDTH = 0.025;
const STEM_UV = { root: -1, top: -0.01 } as const;
const SHOULDER_UV = 0.6;
const FULL_TURN = Math.PI * 2;

function petalPoint(angle: number, reach: number, lift: number): number[] {
  const distance = SHAPE.radius * reach;
  return [Math.cos(angle) * distance, SHAPE.height + SHAPE.radius * lift, Math.sin(angle) * distance];
}

export function blossomGeometry(): THREE.BufferGeometry {
  const position = [-STEM_HALF_WIDTH, 0, 0, STEM_HALF_WIDTH, 0, 0, 0, SHAPE.height, 0];
  const uv = [0, STEM_UV.root, 0, STEM_UV.root, 0, STEM_UV.top];
  for (let petal = 0; petal < BLOSSOM.petals; petal += 1) {
    const angle = (petal / BLOSSOM.petals) * FULL_TURN;
    const center = [0, SHAPE.height, 0];
    const left = petalPoint(angle - SHAPE.spread, SHAPE.shoulder, SHAPE.shoulderLift);
    const right = petalPoint(angle + SHAPE.spread, SHAPE.shoulder, SHAPE.shoulderLift);
    const tip = petalPoint(angle, 1, SHAPE.cup);
    position.push(...center, ...left, ...tip, ...center, ...tip, ...right);
    uv.push(0, 0, 0, SHOULDER_UV, 0, 1, 0, 0, 0, 1, 0, SHOULDER_UV);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.computeVertexNormals();
  return geometry;
}
