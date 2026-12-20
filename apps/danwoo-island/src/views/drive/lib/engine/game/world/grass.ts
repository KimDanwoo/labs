import gsap from 'gsap';
import { attribute, color, cos, Fn, If, mix, positionLocal, renderGroup, sin, uniform, varying, vec3 } from 'three/tsl';
import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { MeshDefaultMaterial } from '@views/drive/lib/engine/game/materials/meshDefaultMaterial';
import { QUALITY, type QualityLevel } from '@views/drive/lib/engine/game/quality';
import { TICK_ORDER } from '@views/drive/lib/engine/game/tickOrder';
import { prefersReducedMotion } from '@views/drive/lib/engine/game/utilities/reducedMotion';
import { PITCH_EASE_SECONDS } from '@views/drive/lib/engine/game/view/viewConfig';
import { swayOffset, upNormal } from '@views/drive/lib/engine/game/world/floraNodes';
import {
  cellCount,
  fieldSize,
  GRASS_CELL,
  isCellInField,
  LOW_SHARE,
  LUSH,
  plantCell,
  shownTufts,
  terrainGrass,
  TUFT_STRIDE,
} from '@views/drive/lib/engine/game/world/grassField';
import { patchNoise, TURF_EDGE, turfColor, turfCover } from '@views/drive/lib/engine/game/world/groundNodes';
import { ISLAND_COLORS } from '@views/drive/lib/engine/game/world/islandMaterials';
import { bladeIndexCount, TUFT, TUFT_REACH, tuftGeometry } from '@views/drive/lib/engine/game/world/tuftGeometry';

const FADE_START = 0.92;
const GROW_FROM = 0.3;
const SIZE = { fringe: 0.62, sparse: 0.55, full: 1.3, jitter: 0.35, low: 1.2 } as const;
const EDGE_BAND = 0.14;
const SHOW_SOFT = 0.1;
const TIP = { color: ISLAND_COLORS.leafTip, mix: 0.32, from: 0.35, tone: 0.08 } as const;
const YAW_TURNS = 7;
const JITTER_SALT = 13.7;
const WIND_SCALE = 1.5;
const TRAMPLE = 0.85;
const THROTTLE_ORDER = 2;
const FULL_TURN = Math.PI * 2;

interface GrassCell {
  readonly x: number;
  readonly z: number;
  readonly tufts: number;
  readonly mesh: THREE.Mesh<THREE.InstancedBufferGeometry, MeshDefaultMaterial>;
}

function cellGeometry(
  template: THREE.BufferGeometry,
  tufts: Float32Array,
  center: THREE.Vector3,
): THREE.InstancedBufferGeometry {
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.setIndex(template.index);
  for (const [name, shared] of Object.entries(template.attributes)) geometry.setAttribute(name, shared);
  geometry.setAttribute('tuft', new THREE.InstancedBufferAttribute(tufts, TUFT_STRIDE));
  geometry.instanceCount = tufts.length / TUFT_STRIDE;
  geometry.boundingSphere = new THREE.Sphere(center, GRASS_CELL.size * Math.SQRT1_2 + TUFT_REACH);
  return geometry;
}

export class Grass {
  readonly #center = uniform(new THREE.Vector2()).setGroup(renderGroup);
  readonly #radius = uniform(1).setGroup(renderGroup);
  readonly #growth = uniform(0).setGroup(renderGroup);
  readonly #share = uniform(1).setGroup(renderGroup);
  readonly #extraBlades = uniform(1).setGroup(renderGroup);
  readonly #focus = { x: 0, z: 0 };
  readonly #field = new THREE.Group();
  readonly #cells: GrassCell[] = [];

  constructor() {
    const game = getGame();
    const material = this.#material();
    const template = tuftGeometry();
    const grassAt = terrainGrass(game.texture('terrainTexture').image);
    const half = cellCount() / 2;
    for (let z = -half; z < half; z += 1) {
      for (let x = -half; x < half; x += 1) {
        const tufts = plantCell({ x, z }, grassAt);
        if (tufts.length === 0) continue;
        const center = new THREE.Vector3((x + 0.5) * GRASS_CELL.size, 0, (z + 0.5) * GRASS_CELL.size);
        const mesh = new THREE.Mesh(cellGeometry(template, tufts, center), material);
        mesh.name = 'beachGrass';
        mesh.receiveShadow = true;
        mesh.matrixAutoUpdate = false;
        this.#cells.push({ x, z, tufts: tufts.length / TUFT_STRIDE, mesh });
      }
    }
    this.#field.name = 'grassField';
    this.#field.matrixAutoUpdate = false;
    this.#field.add(...this.#cells.map(({ mesh }) => mesh));
    game.scene.add(this.#field);
    this.#applyQuality(game.quality.level, 0);
    this.#resize();

    game.ticker.events.on('tick', () => this.update(), TICK_ORDER.grass);
    game.viewport.events.on('throttleChange', () => this.#resize(), THROTTLE_ORDER);
    game.quality.events.on('change', (level) => this.#applyQuality(level, PITCH_EASE_SECONDS));
  }

  #resize(): void {
    this.#radius.value = fieldSize(getGame().view.optimalArea.radius) / 2;
  }

  #applyQuality(level: QualityLevel, seconds: number): void {
    const isLow = level === QUALITY.low;
    const duration = prefersReducedMotion() ? 0 : seconds;
    if (!isLow) this.#draw(QUALITY.high);
    const ease = { duration, ease: 'sine.inOut', overwrite: true } as const;
    gsap.to(this.#extraBlades, { ...ease, value: isLow ? 0 : 1 });
    gsap.to(this.#share, { ...ease, value: isLow ? LOW_SHARE : 1, onComplete: () => this.#draw(level) });
  }

  #draw(level: QualityLevel): void {
    const isLow = level === QUALITY.low;
    const share = isLow ? LOW_SHARE + SHOW_SOFT : 1;
    const indices = bladeIndexCount(isLow ? TUFT.lowBlades : TUFT.blades);
    for (const { mesh, tufts } of this.#cells) {
      mesh.geometry.instanceCount = shownTufts(tufts, share);
      mesh.geometry.setDrawRange(0, indices);
    }
  }

  #material(): MeshDefaultMaterial {
    const game = getGame();
    const tuft = attribute('tuft', 'vec4');
    const blade = attribute('blade', 'vec4');
    const ground = tuft.xy;
    const cover = turfCover(game.terrain.terrainNode(ground).g, ground);
    const shade = varying(blade.y);
    const tone = varying(blade.z);
    const root = varying(turfColor(cover, ground, patchNoise(ground)));
    const tip = mix(root, color(TIP.color), TIP.mix).mul(tone.mul(TIP.tone).add(1));

    const material = new MeshDefaultMaterial({
      side: THREE.DoubleSide,
      colorNode: mix(root, tip, shade.smoothstep(TIP.from, 1)).rgb,
      normalNode: upNormal(),
      hasWater: false,
      hasLightBounce: false,
    });

    material.positionNode = Fn(() => {
      const terrainData = game.terrain.terrainNode(ground);
      const seed = tuft.w;
      const inside = cover.smoothstep(TURF_EDGE.level, TURF_EDGE.level + EDGE_BAND);
      const lushSize = mix(SIZE.sparse, SIZE.full, tuft.z.smoothstep(...LUSH.dense));
      const isTurf = cover.step(TURF_EDGE.level);
      const jitter = seed.mul(JITTER_SALT).fract().sub(0.5).mul(SIZE.jitter).add(1);
      const upright = terrainData.a.mul(TRAMPLE).oneMinus();
      const shown = this.#share.sub(seed).div(SHOW_SOFT).add(1).clamp(0, 1);
      const reach = ground.sub(this.#center).length();
      const inField = reach.smoothstep(this.#radius.mul(FADE_START), this.#radius).oneMinus();
      const extra = mix(1, this.#extraBlades, blade.w).mul(mix(SIZE.low, 1, this.#extraBlades));
      const size = mix(SIZE.fringe, lushSize, inside)
        .mul(isTurf)
        .mul(jitter)
        .mul(upright)
        .mul(shown)
        .mul(inField)
        .mul(this.#growth)
        .mul(extra)
        .toVar();
      const yaw = seed.mul(FULL_TURN * YAW_TURNS);
      const turn = vec3(
        positionLocal.x.mul(cos(yaw)).sub(positionLocal.z.mul(sin(yaw))),
        positionLocal.y,
        positionLocal.x.mul(sin(yaw)).add(positionLocal.z.mul(cos(yaw))),
      );
      const planted = vec3(ground.x, 0, ground.y).add(turn.mul(size)).toVar();
      If(size.greaterThan(0), () => {
        planted.addAssign(swayOffset(ground, blade.x.mul(size), seed, WIND_SCALE));
      });
      return planted;
    })();
    return material;
  }

  update(): void {
    const { view } = getGame();
    const isFlying = view.overview.amount > 0;
    const { x, z } = isFlying ? view.focusPoint.smoothedPosition : view.optimalArea.position;
    this.#center.value.set(x, z);
    this.#focus.x = x;
    this.#focus.z = z;
    this.#growth.value = 1 - THREE.MathUtils.smoothstep(view.overview.amount, 0, GROW_FROM);
    const isGrowing = this.#growth.value > 0;
    this.#field.visible = isGrowing;
    if (!isGrowing) return;
    const radius = this.#radius.value;
    for (let index = 0; index < this.#cells.length; index += 1) {
      const cell = this.#cells[index];
      if (cell) cell.mesh.visible = isCellInField(cell, this.#focus, radius);
    }
  }
}
