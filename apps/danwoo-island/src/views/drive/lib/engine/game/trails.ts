import { mix, normalWorld, uniform } from 'three/tsl';
import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { MeshDefaultMaterial } from '@views/drive/lib/engine/game/materials/meshDefaultMaterial';
import { TICK_ORDER } from '@views/drive/lib/engine/game/tickOrder';
import { classifySurface, SURFACE, type Surface, terrainTexel } from '@views/drive/lib/engine/game/trailSurface';

export interface Trail {
  readonly position: THREE.Vector3;
  alpha: number;
  splash: number;
  readonly lastPosition: THREE.Vector3;
  owed: number;
}

type Range = readonly [from: number, to: number];

interface Look {
  readonly shades: readonly string[];
  readonly size: Range;
  readonly upward: Range;
  readonly sideways: number;
  readonly drag: number;
  readonly gravity: number;
  readonly lifetime: number;
  readonly flatten: number;
}

interface Puff {
  readonly origin: THREE.Vector3;
  readonly velocity: THREE.Vector3;
  look: Look;
  size: number;
  age: number;
}

const LOOKS: Record<Surface, Look> = {
  [SURFACE.sand]: {
    shades: ['#f7e6c1', '#e9cf9c'],
    size: [0.26, 0.5],
    upward: [0.5, 1.3],
    sideways: 1.1,
    drag: 0.3,
    gravity: 1.2,
    lifetime: 0.75,
    flatten: 0.72,
  },
  [SURFACE.turf]: {
    shades: ['#d8c592', '#63b04a'],
    size: [0.16, 0.3],
    upward: [0.9, 1.8],
    sideways: 0.8,
    drag: 0.25,
    gravity: 4.5,
    lifetime: 0.7,
    flatten: 0.55,
  },
  [SURFACE.water]: {
    shades: ['#ffffff', '#d5f1f0'],
    size: [0.16, 0.3],
    upward: [2.2, 4.2],
    sideways: 1.7,
    drag: 0.15,
    gravity: 11,
    lifetime: 0.75,
    flatten: 1,
  },
};
const SHADES = [...new Set(Object.values(LOOKS).flatMap(({ shades }) => shades))];
const POOL_SIZE = 72;
const PER_METER = 5;
const PUFF_DETAIL = 1;
const PUFF_SHADE = 0.84;
const BOOST_SIZE = 0.55;
const MAX_STEP = 3;
const POP = 0.18;
const RGBA = 4;
const BYTE = 255;
const TERRAIN_CHANNEL = { grass: 1, depth: 2 } as const;
const SPLASH_PUFFS = 8;
const FULL_TURN = Math.PI * 2;

const between = ([from, to]: Range): number => from + Math.random() * (to - from);

function readTerrain(): (x: number, z: number) => Surface {
  const image: unknown = getGame().texture('terrainTexture').image;
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d', { willReadFrequently: true });
  const isDrawable = image instanceof HTMLImageElement || image instanceof ImageBitmap;
  if (!context) return () => SURFACE.sand;
  if (!isDrawable) return () => SURFACE.sand;
  canvas.width = image.width;
  canvas.height = image.height;
  context.drawImage(image, 0, 0);
  const { data, width } = context.getImageData(0, 0, canvas.width, canvas.height);
  return (x, z) => {
    const [column, row] = terrainTexel(x, z, width);
    const texel = (row * width + column) * RGBA;
    return classifySurface({
      grass: (data[texel + TERRAIN_CHANNEL.grass] ?? 0) / BYTE,
      depth: (data[texel + TERRAIN_CHANNEL.depth] ?? 0) / BYTE,
    });
  };
}

const puffShades = new WeakMap<THREE.Object3D, THREE.Color>();

function puffMaterial(): MeshDefaultMaterial {
  const shade = uniform(new THREE.Color()).onObjectUpdate(({ object }) =>
    object ? puffShades.get(object) : undefined,
  );
  const material = new MeshDefaultMaterial({
    colorNode: mix(shade.mul(PUFF_SHADE), shade, normalWorld.y.mul(1 / 2).add(1 / 2)).rgb,
    hasCoreShadows: false,
    hasDropShadows: false,
    hasLightBounce: false,
    hasWater: false,
  });
  material.userData.prevent = true;
  return material;
}

class PuffPool {
  readonly #mesh: THREE.InstancedMesh;
  readonly #puffs: Puff[] = Array.from({ length: POOL_SIZE }, () => ({
    origin: new THREE.Vector3(),
    velocity: new THREE.Vector3(),
    look: LOOKS[SURFACE.sand],
    size: 0,
    age: Infinity,
  }));
  readonly #matrix = new THREE.Matrix4();
  readonly #position = new THREE.Vector3();
  readonly #rotation = new THREE.Quaternion();
  readonly #scale = new THREE.Vector3();
  #next = 0;

  constructor(geometry: THREE.BufferGeometry, material: THREE.Material, shade: string) {
    this.#mesh = new THREE.InstancedMesh(geometry, material, POOL_SIZE);
    this.#mesh.name = `trailPuffs:${shade}`;
    puffShades.set(this.#mesh, new THREE.Color(shade));
    this.#mesh.frustumCulled = false;
    this.#mesh.visible = false;
    this.#mesh.instanceMatrix.array.fill(0);
    getGame().scene.add(this.#mesh);
  }

  spawn(): Puff {
    const puff = this.#puffs[this.#next] ?? this.#puffs[0];
    if (!puff) throw new Error('먼지 풀이 비어 있어요.');
    this.#next = (this.#next + 1) % POOL_SIZE;
    puff.age = 0;
    return puff;
  }

  update(delta: number): void {
    let hasLive = false;
    for (let index = 0; index < this.#puffs.length; index += 1) {
      const puff = this.#puffs[index];
      const isLive = puff !== undefined && this.#advance(index, puff, delta);
      if (isLive) hasLive = true;
    }
    const isShown = hasLive || this.#mesh.visible;
    this.#mesh.visible = hasLive;
    if (isShown) this.#mesh.instanceMatrix.needsUpdate = true;
  }

  #advance(index: number, puff: Puff, delta: number): boolean {
    const { look, origin, velocity } = puff;
    if (puff.age >= look.lifetime) return false;
    puff.age += delta;
    const life = Math.min(1, puff.age / look.lifetime);
    const travel = (1 - Math.exp(-puff.age / look.drag)) * look.drag;
    const size = puff.size * Math.min(1, life / POP) * (1 - life);
    this.#position.copy(origin).addScaledVector(velocity, travel);
    this.#position.y = Math.max(origin.y, origin.y + velocity.y * puff.age - (look.gravity * puff.age ** 2) / 2);
    this.#scale.set(size, size * look.flatten, size);
    this.#mesh.setMatrixAt(index, this.#matrix.compose(this.#position, this.#rotation, this.#scale));
    return size > 0;
  }
}

export class Trails {
  readonly #items: Trail[] = [];
  readonly #pools: Map<string, PuffPool>;
  readonly #surfaceAt = readTerrain();
  readonly #heading = new THREE.Vector3();

  constructor() {
    const geometry = new THREE.IcosahedronGeometry(1, PUFF_DETAIL);
    const material = puffMaterial();
    this.#pools = new Map(SHADES.map((shade) => [shade, new PuffPool(geometry, material, shade)]));
    getGame().ticker.events.on('tick', () => this.update(), TICK_ORDER.trails);
  }

  create(): Trail {
    const trail: Trail = {
      position: new THREE.Vector3(),
      alpha: 0,
      splash: 0,
      lastPosition: new THREE.Vector3(Infinity, Infinity, Infinity),
      owed: 0,
    };
    this.#items.push(trail);
    return trail;
  }

  #emit(trail: Trail, travelled: number): void {
    const { position, alpha } = trail;
    const look = LOOKS[this.#surfaceAt(position.x, position.z)];
    trail.owed += travelled * PER_METER * alpha;
    while (trail.owed >= 1) {
      trail.owed -= 1;
      this.#spawn(look, position, alpha);
    }
  }

  #splash(trail: Trail): void {
    const { position, splash } = trail;
    const look = LOOKS[this.#surfaceAt(position.x, position.z)];
    trail.splash = 0;
    for (let index = 0; index < SPLASH_PUFFS; index += 1) {
      const angle = (index / SPLASH_PUFFS) * FULL_TURN;
      this.#heading.set(Math.cos(angle), 0, Math.sin(angle));
      this.#spawn(look, position, splash);
    }
  }

  #spawn(look: Look, position: THREE.Vector3, alpha: number): void {
    const ground = look === LOOKS[SURFACE.water] ? getGame().water.surfaceElevation : position.y;
    const shade = look.shades[Math.floor(Math.random() * look.shades.length)] ?? '';
    const puff = this.#pools.get(shade)?.spawn();
    if (!puff) return;
    const sideways = (Math.random() - 1 / 2) * 2 * look.sideways;
    puff.look = look;
    puff.size = between(look.size) * (1 + alpha * BOOST_SIZE);
    puff.origin.set(position.x, ground, position.z);
    puff.velocity.set(
      -this.#heading.x * alpha - this.#heading.z * sideways,
      between(look.upward) * (1 + alpha) * (1 / 2),
      -this.#heading.z * alpha + this.#heading.x * sideways,
    );
  }

  update(): void {
    for (const trail of this.#items) {
      if (trail.splash > 0) this.#splash(trail);
      const travelled = trail.lastPosition.distanceTo(trail.position);
      const isMoving = trail.alpha > 0 && travelled > 0 && travelled < MAX_STEP;
      if (isMoving) {
        this.#heading.subVectors(trail.position, trail.lastPosition).setY(0).normalize();
        this.#emit(trail, travelled);
      }
      trail.lastPosition.copy(trail.position);
    }
    const delta = getGame().ticker.deltaScaled;
    for (const pool of this.#pools.values()) pool.update(delta);
  }
}
