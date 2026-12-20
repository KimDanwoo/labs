import { color, float, If, luminance, mix, sin, texture, vec2, vec3 } from 'three/tsl';
import type * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { LUSH } from '@views/drive/lib/engine/game/world/grassField';
import { ISLAND_COLORS } from '@views/drive/lib/engine/game/world/islandMaterials';

type FloatNode = THREE.Node<'float'>;
type Vec2Node = THREE.Node<'vec2'>;
type Vec3Node = THREE.Node<'vec3'>;

const NOISE = { broad: 0.011, patch: 0.043, fine: 0.19, tuft: 0.31, patchShift: [0.37, 0.61] } as const;
export const TURF_EDGE = { level: 0.5, patchWobble: 0.42, fineWobble: 0.2, softness: 0.012 } as const;
const TURF = {
  deep: ISLAND_COLORS.leafDeep,
  mid: ISLAND_COLORS.leafMid,
  light: ISLAND_COLORS.leafLight,
  rim: ISLAND_COLORS.leafShadow,
  broadShare: 0.55,
  deepBand: [0.34, 0.5],
  lightBand: [0.46, 0.64],
  rimWidth: 0.16,
  rimStrength: 0.75,
  cool: ISLAND_COLORS.leafTeal,
  coolBand: [0.42, 0.2],
  coolShare: 0.45,
  sun: ISLAND_COLORS.leafSun,
  sunBand: [0.58, 0.82],
  sunShare: 0.4,
  muted: 0.12,
} as const;
const CLUMP_SHADE = 0.13;
const SAND = {
  toneLow: 0.93,
  toneHigh: 1.05,
  turfShade: 0.86,
  turfShadeWidth: 0.2,
  underwater: [0.14, 0.26],
} as const;
const RIPPLE = {
  direction: [0.62, 0.78],
  frequency: 5.2,
  warp: 9,
  band: [0.35, 0.9],
  patch: [0.42, 0.6],
  shade: 0.9,
} as const;
const WET = { from: 0.03, wobble: 0.05, softness: 0.006, tint: [0.8, 0.74, 0.66], sheen: [0.1, 0.19] } as const;
const SPECK = {
  cell: 1.1,
  share: 0.07,
  cluster: [0.5, 0.6],
  radius: [0.03, 0.075],
  margin: 0.2,
  shadowShift: 0.02,
  shadow: 0.86,
  shell: ISLAND_COLORS.shell,
  coral: ISLAND_COLORS.coralSand,
  pebble: ISLAND_COLORS.pebble,
  shellShare: 0.4,
  coralShare: 0.7,
  softness: 0.015,
} as const;
const TREAD = { sand: 0.94, turf: 0.8 } as const;
const HASH_SALT = { first: [0, 0], second: [17, 43], third: [71, 29] } as const;
type Salt = readonly [number, number];

const band = (value: FloatNode, [from, to]: readonly [number, number]): FloatNode => value.smoothstep(from, to);

function cellRandoms(position: Vec2Node, cellSize: number): { local: Vec2Node; roll: (salt: Salt) => FloatNode } {
  const { noises } = getGame();
  const scaled = position.div(cellSize);
  const cell = scaled.floor();
  const roll = (salt: Salt): FloatNode =>
    noises.sample(
      noises.hash,
      cell
        .add(vec2(...salt))
        .add(0.5)
        .div(noises.resolution),
    ).r;
  return { local: scaled.fract(), roll };
}

export function patchNoise(position: Vec2Node): FloatNode {
  return texture(getGame().noises.perlin, position.mul(NOISE.patch)).r;
}

export function patchTurfCover(grass: FloatNode, position: Vec2Node): FloatNode {
  const patch = texture(getGame().noises.perlin, position.mul(NOISE.patch).add(vec2(...NOISE.patchShift))).r;
  return grass.add(patch.sub(0.5).mul(TURF_EDGE.patchWobble));
}

export function turfCover(grass: FloatNode, position: Vec2Node): FloatNode {
  const fine = texture(getGame().noises.perlin, position.mul(NOISE.fine)).r;
  return patchTurfCover(grass, position).add(fine.sub(0.5).mul(TURF_EDGE.fineWobble));
}

export function lushnessNode(position: Vec2Node): FloatNode {
  const [clumpX, clumpZ] = LUSH.clump;
  const [bendX, bendZ] = LUSH.bend;
  const [sweepX, sweepZ] = LUSH.sweep;
  const clumps = sin(position.x.mul(clumpX).add(sin(position.y.mul(bendZ)).mul(LUSH.bendStrength))).add(
    sin(position.y.mul(clumpZ).add(sin(position.x.mul(bendX)).mul(LUSH.bendStrength))),
  );
  const sweep = sin(position.x.mul(sweepX).add(position.y.mul(sweepZ)));
  const wave = clumps
    .div(2)
    .mul(1 - LUSH.sweepShare)
    .add(sweep.mul(LUSH.sweepShare));
  return wave.div(2).add(0.5).clamp(0, 1);
}

export function turfColor(cover: FloatNode, position: Vec2Node, patch: FloatNode): Vec3Node {
  const { noises } = getGame();
  const broad = noises.sample(noises.perlin, position.mul(NOISE.broad)).r;
  const tone = mix(patch, broad, TURF.broadShare);
  const tuft = noises.sample(noises.perlin, position.mul(NOISE.tuft).add(vec2(...NOISE.patchShift))).r;
  const toned = mix(
    mix(color(TURF.deep), color(TURF.mid), band(tuft, TURF.deepBand)),
    color(TURF.light),
    band(tone, TURF.lightBand),
  );
  const cooled = mix(toned, color(TURF.cool), band(broad, TURF.coolBand).mul(TURF.coolShare));
  const sunned = mix(cooled, color(TURF.sun), band(patch, TURF.sunBand).mul(TURF.sunShare));
  const muted = mix(sunned, vec3(luminance(sunned)), TURF.muted);
  const rim = cover.smoothstep(TURF_EDGE.level, TURF_EDGE.level + TURF.rimWidth).oneMinus();
  const rimmed = mix(muted, color(TURF.rim), rim.mul(TURF.rimStrength));
  const clump = band(lushnessNode(position), LUSH.dense);
  return rimmed.mul(clump.mul(CLUMP_SHADE).oneMinus()).rgb;
}

interface SandInputs {
  readonly base: Vec3Node;
  readonly terrainData: THREE.Node<'vec4'>;
  readonly cover: FloatNode;
  readonly position: Vec2Node;
  readonly patch: FloatNode;
}

function sandColor({ base, terrainData, cover, position, patch }: SandInputs): Vec3Node {
  const depth = terrainData.b;
  const { noises } = getGame();
  const broad = noises.sample(noises.perlin, position.mul(NOISE.broad).add(vec2(...NOISE.patchShift))).r;
  const dry = band(depth, SAND.underwater).oneMinus();

  const wave = sin(
    position
      .dot(vec2(...RIPPLE.direction))
      .mul(RIPPLE.frequency)
      .add(patch.mul(RIPPLE.warp)),
  );
  const ripple = band(wave, RIPPLE.band).mul(band(broad, RIPPLE.patch)).mul(dry);
  const tone = mix(SAND.toneLow, SAND.toneHigh, patch);
  const turfShade = cover.smoothstep(TURF_EDGE.level - SAND.turfShadeWidth, TURF_EDGE.level);
  const shaded = base
    .mul(tone)
    .mul(mix(1, RIPPLE.shade, ripple))
    .mul(mix(1, SAND.turfShade, turfShade));

  const wetEdge = depth.add(patch.sub(0.5).mul(WET.wobble));
  const wet = wetEdge.smoothstep(WET.from, WET.from + WET.softness).mul(band(depth, WET.sheen).oneMinus());
  const damp = mix(shaded, shaded.mul(vec3(...WET.tint)), wet);

  const { local, roll } = cellRandoms(position, SPECK.cell);
  const open = dry.mul(cover.smoothstep(0, TURF_EDGE.level).oneMinus()).mul(terrainData.r.oneMinus());
  const presence = roll(HASH_SALT.first).step(SPECK.share).mul(band(broad, SPECK.cluster)).mul(open).toVar();
  const speckled = damp.toVar();
  If(presence.greaterThan(0), () => {
    const spot = roll(HASH_SALT.second);
    const kind = roll(HASH_SALT.third);
    const center = vec2(spot, kind)
      .mul(1 - SPECK.margin * 2)
      .add(SPECK.margin);
    const radius = mix(SPECK.radius[0], SPECK.radius[1], spot).div(SPECK.cell);
    const disc = (shift: number): FloatNode =>
      local.sub(center).sub(shift).length().smoothstep(radius.sub(SPECK.softness), radius).oneMinus().mul(presence);
    const tint = mix(
      mix(color(SPECK.pebble), color(SPECK.coral), kind.step(SPECK.coralShare)),
      color(SPECK.shell),
      kind.step(SPECK.shellShare),
    );
    const shadowed = mix(damp, damp.mul(SPECK.shadow), disc(SPECK.shadowShift / SPECK.cell));
    speckled.assign(mix(shadowed, tint, disc(0)));
  });
  return speckled.rgb;
}

export function groundColor(inputs: Omit<SandInputs, 'cover'>): Vec3Node {
  const { terrainData, position } = inputs;
  const patch = inputs.patch.toVar();
  const cover = turfCover(terrainData.g, position).toVar();
  const softness = cover.fwidth().add(TURF_EDGE.softness);
  const turf = cover.smoothstep(float(TURF_EDGE.level).sub(softness), float(TURF_EDGE.level).add(softness)).toVar();
  const sand = vec3(0).toVar();
  const lawn = vec3(0).toVar();
  If(turf.lessThan(1), () => {
    sand.assign(sandColor({ ...inputs, cover, patch }));
  });
  If(turf.greaterThan(0), () => {
    lawn.assign(turfColor(cover, position, patch));
  });
  const pressed = mix(float(TREAD.sand), float(TREAD.turf), turf);
  return mix(sand, lawn, turf).mul(mix(float(1), pressed, terrainData.a)).rgb;
}
