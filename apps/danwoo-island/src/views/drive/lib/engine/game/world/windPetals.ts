import { alea } from 'seedrandom';
import { attribute, color, cos, Fn, mix, positionGeometry, rotate, sin, step, vec2, vec3 } from 'three/tsl';
import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { MeshDefaultMaterial } from '@views/drive/lib/engine/game/materials/meshDefaultMaterial';
import { upNormal } from '@views/drive/lib/engine/game/world/floraNodes';
import { BLOSSOMS } from '@views/drive/lib/engine/game/world/flowers';

const PER_TREE = 5;
const PETAL = { width: 0.3, length: 0.18 } as const;
const PETAL_CORNERS = [
  [-PETAL.width / 2, 0],
  [-PETAL.width / 4, -PETAL.length / 2],
  [PETAL.width / 4, -PETAL.length / 2],
  [PETAL.width / 2, 0],
  [PETAL.width / 4, PETAL.length / 2],
  [-PETAL.width / 4, PETAL.length / 2],
] as const;
const PETAL_INDICES = [0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5] as const;
const TAU = Math.PI * 2;
const CANOPY = { height: 2.6, radius: 0.9 } as const;
const LANDING = { reach: 2.4, rest: 0.04 } as const;
const CYCLE = { seconds: 16, spread: 10, fallShare: 0.24, appear: 0.03, fadeFrom: 0.86 } as const;
const TUMBLE = { turns: 2.5, sway: 0.35, swayTurns: 1.5 } as const;
const SHADE = 0.8;
const PINK_SHARE = 0.3;

function petalGeometry(trees: readonly THREE.Vector3[]): THREE.BufferGeometry {
  const random = alea('fallingPetals');
  const count = trees.length * PER_TREE;
  const corners = PETAL_CORNERS.length;
  const positions = new Float32Array(count * corners * 3);
  const anchors = new Float32Array(count * corners * 3);
  const seeds = new Float32Array(count * corners * 4);
  const indices = new Uint16Array(count * PETAL_INDICES.length);

  for (let petal = 0; petal < count; petal += 1) {
    const tree = trees[Math.floor(petal / PER_TREE)] ?? new THREE.Vector3();
    const seed = [random(), random(), random(), random()];
    for (const [corner, [x, z]] of PETAL_CORNERS.entries()) {
      const vertex = petal * corners + corner;
      positions.set([x, 0, z], vertex * 3);
      anchors.set([tree.x, tree.y, tree.z], vertex * 3);
      seeds.set(seed, vertex * 4);
    }
    indices.set(
      PETAL_INDICES.map((corner) => petal * corners + corner),
      petal * PETAL_INDICES.length,
    );
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('anchor', new THREE.Float32BufferAttribute(anchors, 3));
  geometry.setAttribute('seed', new THREE.Float32BufferAttribute(seeds, 4));
  geometry.index = new THREE.Uint16BufferAttribute(indices, 1);
  return geometry;
}

function petalMaterial(): MeshDefaultMaterial {
  const { ticker } = getGame();
  const pick = attribute('seed', 'vec4').w;
  const material = new MeshDefaultMaterial({
    side: THREE.DoubleSide,
    colorNode: mix(color(BLOSSOMS.plumeria), color(BLOSSOMS.orchid), step(pick, PINK_SHARE)).rgb.mul(SHADE),
    normalNode: upNormal(),
    hasLightBounce: false,
    hasWater: false,
  });
  material.positionNode = Fn(() => {
    const seed = attribute('seed', 'vec4');
    const tree = attribute('anchor', 'vec3');
    const period = seed.x.mul(CYCLE.spread).add(CYCLE.seconds);
    const phase = ticker.elapsedScaledUniform.div(period).add(seed.y).fract();
    const fall = phase.div(CYCLE.fallShare).clamp(0, 1);
    const airborne = fall.oneMinus();

    const heading = seed.z.mul(TAU);
    const outward = vec2(cos(heading), sin(heading));
    const reach = mix(CANOPY.radius, seed.w.mul(LANDING.reach).add(CANOPY.radius), fall);
    const sway = sin(fall.mul(TAU * TUMBLE.swayTurns).add(seed.w.mul(TAU)))
      .mul(TUMBLE.sway)
      .mul(airborne);
    const ground = tree.xz.add(outward.mul(reach)).add(vec2(outward.y.negate(), outward.x).mul(sway));
    const height = tree.y.mul(CANOPY.height).mul(airborne).add(LANDING.rest);

    const tumble = airborne.mul(TAU * TUMBLE.turns);
    const size = phase.smoothstep(0, CYCLE.appear).mul(phase.smoothstep(CYCLE.fadeFrom, 1).oneMinus());
    const corner = rotate(positionGeometry, vec3(tumble, heading, tumble.mul(seed.x)));
    return vec3(ground.x, height, ground.y).add(corner.mul(size));
  })();
  return material;
}

export class WindPetals {
  constructor(trees: readonly THREE.Vector3[]) {
    const mesh = new THREE.Mesh(petalGeometry(trees), petalMaterial());
    mesh.name = 'fallingPetals';
    mesh.frustumCulled = false;
    mesh.receiveShadow = true;
    getGame().scene.add(mesh);
  }
}
