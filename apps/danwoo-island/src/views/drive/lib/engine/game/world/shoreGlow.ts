import { color, float, Fn, If, mix, smoothstep, uniform, vec3 } from 'three/tsl';
import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { ISLAND_COLORS } from '@views/drive/lib/engine/game/world/islandMaterials';

type FloatNode = THREE.Node<'float'>;
type Vec2Node = THREE.Node<'vec2'>;
type Vec3Node = THREE.Node<'vec3'>;
type Vec4Node = THREE.Node<'vec4'>;

const SEA = { from: 0.1, to: 0.34 } as const;
const SHEEN = { from: 0.02, peak: 0.07, to: 0.2, strength: 0.3, patchShare: 0.5 } as const;
const GLINT = {
  frequency: 0.2,
  dot: [0.12, 0.03],
  twinkleSpeed: 1.7,
  phaseSpread: 40,
  sharpness: 3,
  streakFrequency: 0.02,
  streak: [0.5, 0.68],
  strength: 0.6,
} as const;
const PLANKTON = {
  color: ISLAND_COLORS.plankton,
  deep: ISLAND_COLORS.planktonDeep,
  band: [0.025, 0.07, 0.17, 0.3],
  water: [0.03, 0.08],
  dotFrequency: 0.36,
  dot: [0.24, 0.04],
  dotSize: [0.6, 1.3],
  sizeSalt: 7.3,
  presence: 0.5,
  crestJitter: 0.35,
  crest: [0.6, 0.92],
  crestFloor: 0.5,
  twinkleSpeed: 0.9,
  phaseSpread: 31,
  waveFrequency: 7,
  waveSpeed: 0.5,
  wave: [0.55, 1],
  wash: 0.08,
  waveWash: 0.35,
  dots: 1.9,
  wakeRadius: 4.2,
  wakeGlow: 0.7,
  wakeDots: 5,
  track: 0.45,
} as const;
const WAKE = { fullSpeed: 6, height: 0.9 } as const;
const DRY_DEPTH = Math.min(SHEEN.from, PLANKTON.band[0], PLANKTON.water[0], SEA.from);

export const sea = (depth: FloatNode): FloatNode => smoothstep(SEA.from, SEA.to, depth);

export class ShoreGlow {
  readonly #wake = uniform(new THREE.Vector3());
  readonly #isLit = uniform(0);

  update(): void {
    const { physicalVehicle, water, lighting } = getGame();
    const { r, g, b } = lighting.glintColor.value;
    this.#isLit.value = Number(lighting.plankton.value + r + g + b > 0);
    const { position, velocity } = physicalVehicle;
    const isLow = position.y - water.surfaceElevation < WAKE.height;
    const strength = isLow ? Math.min(1, Math.hypot(velocity.x, velocity.z) / WAKE.fullSpeed) : 0;
    this.#wake.value.set(position.x, position.z, strength);
  }

  floorNode(terrainData: Vec4Node, position: Vec2Node, patch: FloatNode): Vec3Node {
    return Fn(() => {
      const glow = vec3(0).toVar();
      const isShoreLit = this.#isLit.greaterThan(0).and(terrainData.b.greaterThan(DRY_DEPTH));
      If(isShoreLit, () => {
        glow.assign(this.#glow(terrainData, position, patch));
      });
      return glow;
    })();
  }

  #glow(terrainData: Vec4Node, position: Vec2Node, patch: FloatNode): Vec3Node {
    const { lighting, noises, ticker, wind } = getGame();
    const depth = terrainData.b;
    const time = ticker.elapsedScaledUniform;

    const wet = smoothstep(SHEEN.from, SHEEN.peak, depth).mul(smoothstep(SHEEN.to, SHEEN.peak, depth));
    const sheen = wet.mul(mix(float(1), patch, SHEEN.patchShare)).mul(SHEEN.strength);

    const cells = noises.sample(noises.voronoi, position.mul(GLINT.frequency).add(wind.direction.mul(wind.localTime)));
    const twinkle = time.mul(GLINT.twinkleSpeed).add(cells.b.mul(GLINT.phaseSpread)).sin().mul(0.5).add(0.5);
    const streak = noises.sample(noises.perlin, position.mul(GLINT.streakFrequency)).r;
    const glint = smoothstep(GLINT.dot[0], GLINT.dot[1], cells.r)
      .mul(twinkle.pow(GLINT.sharpness))
      .mul(smoothstep(GLINT.streak[0], GLINT.streak[1], streak))
      .mul(sea(depth))
      .mul(GLINT.strength);

    const [bandIn, bandFull, bandOut, bandEnd] = PLANKTON.band;
    const band = smoothstep(bandIn, bandFull, depth).mul(smoothstep(bandEnd, bandOut, depth));
    const wetted = smoothstep(PLANKTON.water[0], PLANKTON.water[1], depth);
    const motes = noises.sample(noises.voronoi, position.mul(PLANKTON.dotFrequency));
    const blink = time.mul(PLANKTON.twinkleSpeed).add(motes.b.mul(PLANKTON.phaseSpread)).sin().mul(0.5).add(0.5);
    const size = mix(PLANKTON.dotSize[0], PLANKTON.dotSize[1], motes.b.mul(PLANKTON.sizeSalt).fract());
    const isPresent = motes.b.step(PLANKTON.presence);
    const phase = depth.add(wind.localTime.mul(PLANKTON.waveSpeed)).mul(PLANKTON.waveFrequency).fract();
    const wave = smoothstep(PLANKTON.wave[0], PLANKTON.wave[1], phase);
    const crest = smoothstep(
      PLANKTON.crest[0],
      PLANKTON.crest[1],
      phase.add(motes.b.mul(PLANKTON.crestJitter)).fract(),
    );
    const glow = mix(PLANKTON.crestFloor, 1, crest).mul(blink);
    const mote = smoothstep(size.mul(PLANKTON.dot[0]), size.mul(PLANKTON.dot[1]), motes.r).mul(isPresent).mul(glow);
    const calm = band.mul(mote.mul(PLANKTON.dots).add(wave.mul(PLANKTON.waveWash)).add(PLANKTON.wash));

    const reach = position.sub(this.#wake.xy).length().div(PLANKTON.wakeRadius).oneMinus().clamp(0, 1).pow2();
    const stirred = reach.mul(this.#wake.z).add(terrainData.a.mul(PLANKTON.track));
    const wake = wetted.mul(stirred).mul(mote.mul(PLANKTON.wakeDots).add(PLANKTON.wakeGlow));
    const tint = mix(color(PLANKTON.color), color(PLANKTON.deep), sea(depth));

    return vec3(lighting.glintColor.mul(sheen.add(glint))).add(tint.mul(calm.add(wake)).mul(lighting.plankton));
  }
}
