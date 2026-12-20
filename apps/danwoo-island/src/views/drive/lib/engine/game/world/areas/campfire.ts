import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { attribute, color, Fn, mix, positionLocal, sin, uniform, vec4 } from 'three/tsl';
import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import type { LightSource } from '@views/drive/lib/engine/game/localLights';
import { revealNode } from '@views/drive/lib/engine/game/materials/meshDefaultMaterial';
import { createParts, type Triple } from '@views/drive/lib/engine/game/world/islandGeometry';
import { ISLAND_COLORS } from '@views/drive/lib/engine/game/world/islandMaterials';

interface Tongue {
  readonly offset: readonly [number, number];
  readonly radius: number;
  readonly height: number;
  readonly heat: number;
}

const LOGS = { count: 5, ring: 0.6, foot: 0.35, apex: 1.3, radius: 0.085, sides: 6, spin: 0.4 } as const;
const FLAME = {
  base: 0.36,
  sides: 7,
  segments: 6,
  speed: 3.1,
  sway: 0.11,
  swayBend: 2.4,
  stretch: 0.12,
  stretchRate: 2.3,
  phaseSpread: 2.1,
  bands: [0.34, 0.68],
  heatShift: 0.32,
  flutter: 0.06,
  flutterRate: 4.7,
  intensity: 1.7,
  core: '#fff2bf',
  mid: ISLAND_COLORS.mango,
  tip: '#f0623a',
  boundsMargin: 0.4,
} as const;
const TONGUES: readonly Tongue[] = [
  { offset: [0, 0], radius: 0.27, height: 1.7, heat: 1 },
  { offset: [0.22, 0.06], radius: 0.32, height: 1.15, heat: 0 },
  { offset: [-0.16, 0.2], radius: 0.3, height: 1.3, heat: 0 },
  { offset: [-0.08, -0.22], radius: 0.31, height: 1.05, heat: 0 },
];
const LIGHT = { color: '#ffb066', radius: 6, intensity: 1.7, lift: 1.1, flicker: 0.16, rates: [7.3, 11.9] } as const;

function logsMesh(position: THREE.Vector3): THREE.Group {
  const parts = createParts();
  for (let index = 0; index < LOGS.count; index += 1) {
    const angle = (index / LOGS.count) * Math.PI * 2 + LOGS.spin;
    const foot: Triple = [Math.cos(angle) * LOGS.ring, LOGS.foot, Math.sin(angle) * LOGS.ring];
    parts.rod(index % 2 ? 'wood' : 'woodDark', LOGS.radius, foot, [0, LOGS.apex, 0], LOGS.sides);
  }
  return parts.build(new THREE.Matrix4().makeTranslation(position));
}

function tongueGeometry({ offset: [x, z], radius, height, heat }: Tongue, index: number): THREE.BufferGeometry {
  const geometry = new THREE.ConeGeometry(radius, height, FLAME.sides, FLAME.segments).translate(0, height / 2, 0);
  const { count } = geometry.getAttribute('position');
  const rise = new Float32Array(count);
  for (let vertex = 0; vertex < count; vertex += 1)
    rise[vertex] = geometry.getAttribute('position').getY(vertex) / height;
  geometry.setAttribute('rise', new THREE.BufferAttribute(rise, 1));
  geometry.setAttribute('tongue', new THREE.BufferAttribute(new Float32Array(count).fill(index), 1));
  geometry.setAttribute('heat', new THREE.BufferAttribute(new Float32Array(count).fill(heat), 1));
  return geometry.translate(x, 0, z);
}

function flameMaterial(): THREE.MeshBasicNodeMaterial {
  const time = getGame().ticker.elapsedScaledUniform;
  const rise = attribute<'float'>('rise', 'float');
  const phase = time.mul(FLAME.speed).add(attribute<'float'>('tongue', 'float').mul(FLAME.phaseSpread));
  const material = new THREE.MeshBasicNodeMaterial();
  material.fog = false;
  material.positionNode = Fn(() => {
    const bend = rise.mul(rise).mul(FLAME.sway);
    const moved = positionLocal.toVar();
    moved.x.addAssign(sin(phase.add(rise.mul(FLAME.swayBend))).mul(bend));
    moved.z.addAssign(sin(phase.mul(FLAME.stretchRate).sub(rise.mul(FLAME.swayBend))).mul(bend));
    moved.y.mulAssign(sin(phase.mul(FLAME.stretchRate)).mul(FLAME.stretch).add(1));
    return moved;
  })();
  const intensity = uniform(FLAME.intensity);
  material.outputNode = Fn(() => {
    const flutter = sin(phase.mul(FLAME.flutterRate)).mul(FLAME.flutter);
    const band = rise.sub(attribute<'float'>('heat', 'float').mul(FLAME.heatShift)).add(flutter);
    const [low, high] = FLAME.bands;
    const warm = mix(color(FLAME.core), color(FLAME.mid), band.step(low));
    const fire = mix(warm, color(FLAME.tip), band.step(high));
    return vec4(revealNode(fire.mul(intensity)), 1);
  })();
  return material;
}

function flameMesh(position: THREE.Vector3): THREE.Mesh {
  const tongues = TONGUES.map(tongueGeometry);
  const geometry = mergeGeometries(tongues);
  for (const tongue of tongues) tongue.dispose();
  if (!geometry) throw new Error('모닥불 불꽃을 합치지 못했어요.');
  geometry.computeBoundingSphere();
  if (geometry.boundingSphere) geometry.boundingSphere.radius += FLAME.boundsMargin;
  const mesh = new THREE.Mesh(geometry, flameMaterial());
  mesh.name = 'campfireFlame';
  mesh.position.copy(position).setY(position.y + FLAME.base);
  return mesh;
}

export class Campfire {
  readonly #light: LightSource;

  constructor(position: THREE.Vector3) {
    const game = getGame();
    game.scene.add(logsMesh(position), flameMesh(position));
    this.#light = game.lighting.local.add({
      anchor: position.clone().setY(position.y + LIGHT.lift),
      color: new THREE.Color(LIGHT.color),
      radius: LIGHT.radius,
      intensity: LIGHT.intensity,
    });
  }

  update(elapsed: number): void {
    const [first, second] = LIGHT.rates;
    const flicker = (Math.sin(elapsed * first) + Math.sin(elapsed * second)) / 2;
    this.#light.intensity = LIGHT.intensity * (1 + flicker * LIGHT.flicker);
  }
}
