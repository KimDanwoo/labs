import {
  color,
  float,
  Fn,
  fwidth,
  mix,
  PI,
  positionGeometry,
  positionWorld,
  TWO_PI,
  uniform,
  uv,
  vec2,
  vec4,
} from 'three/tsl';
import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { prefersReducedMotion } from '@views/drive/lib/engine/game/utilities/reducedMotion';
import { ISLAND_COLORS } from '@views/drive/lib/engine/game/world/islandMaterials';

type FloatNode = THREE.Node<'float'>;
type Vec2Node = THREE.Node<'vec2'>;
type ColorNode = THREE.Node<'vec3'> | THREE.Node<'color'>;

const SEA = {
  center: '#0B6A80',
  edge: '#071A2B',
  caustic: '#4FE3D6',
  sunrise: '#FFC46B',
  gradientStart: 2,
  gradientEnd: 42,
  patternScale: 1.7,
  drift: [0.11, -0.07],
  warpFrequency: [0.73, 0.91],
  warpSpeed: [0.17, -0.13],
  warpStrength: 0.9,
  crossFrequency: [1.17, 0.87],
  crossStrength: 0.65,
  lineWidth: 0.018,
  minimumAntialias: 0.012,
  antialiasScale: 1.5,
  haloWidth: 0.24,
  haloStrength: 0.07,
  causticIntensity: 0.38,
  edgeCausticStrength: 0.12,
  sunriseRadius: 5,
  sunriseIntensity: 0.1,
} as const;

const WAVE = {
  width: 7.5,
  height: 1.4,
  crests: 3.5,
  amplitude: 0.16,
  speed: 1.1,
  stroke: 0.045,
  endFade: 0.3,
  softEdge: 0.04,
  coral: '#FF7A59',
  gold: '#FFD27A',
  teal: '#4FE3D6',
  trackIntensity: 0.55,
  trackOpacity: 0.16,
  activeIntensity: 1.4,
  activeOpacity: 0.9,
  minimumAntialias: 0.002,
} as const;

const BOAT = {
  hull: 0.17,
  keelRatio: 0.55,
  keel: 0.07,
  deck: 0.03,
  mast: 0.015,
  sail: 0.3,
  sailWidth: 0.18,
  color: '#FFF4DC',
  intensity: 1.2,
  fadeIn: 0.006,
} as const;

const FOAM = { color: ISLAND_COLORS.ink, minimumWidth: 0.001 } as const;

export const TIDE_REVEAL = { color: FOAM.color, intensity: 1 } as const;
export const TIDE_RENDER_ORDER = { sea: 97, wave: 98 } as const;
export const TIDE_LAYER = 1;

function causticPattern(offset: Vec2Node, time: FloatNode): FloatNode {
  const point = offset
    .mul(SEA.patternScale)
    .add(time.mul(vec2(...SEA.drift)))
    .toVar();
  const warp = vec2(
    point.y.mul(SEA.warpFrequency[0]).add(time.mul(SEA.warpSpeed[0])).sin(),
    point.x.mul(SEA.warpFrequency[1]).add(time.mul(SEA.warpSpeed[1])).cos(),
  );
  const warped = point.add(warp.mul(SEA.warpStrength)).toVar();
  const first = warped.x.add(warped.y.mul(SEA.crossFrequency[0]).sin().mul(SEA.crossStrength)).sin().abs();
  const second = warped.y.add(warped.x.mul(SEA.crossFrequency[1]).cos().mul(SEA.crossStrength)).sin().abs();
  const distance = first.min(second).toVar();
  const antialias = fwidth(distance).max(SEA.minimumAntialias).mul(SEA.antialiasScale);
  const core = distance.smoothstep(SEA.lineWidth, antialias.add(SEA.lineWidth)).oneMinus();
  const halo = distance.smoothstep(SEA.lineWidth, SEA.haloWidth).oneMinus().mul(SEA.haloStrength);
  return core.add(halo);
}

function seaColor(offset: Vec2Node, time: FloatNode): ColorNode {
  const distance = offset.length().toVar();
  const depth = distance.smoothstep(SEA.gradientStart, SEA.gradientEnd).toVar();
  const base = mix(color(SEA.center), color(SEA.edge), depth);
  const causticFade = mix(float(1), float(SEA.edgeCausticStrength), depth);
  const caustics = color(SEA.caustic).mul(causticPattern(offset, time)).mul(causticFade).mul(SEA.causticIntensity);
  const glow = distance.div(SEA.sunriseRadius).pow(2).negate().exp();
  const sunrise = color(SEA.sunrise).mul(glow).mul(SEA.sunriseIntensity);
  return base.add(caustics).add(sunrise);
}

export function tideSeaMaterial(): THREE.MeshBasicNodeMaterial {
  const { reveal, ticker } = getGame();
  const material = new THREE.MeshBasicNodeMaterial({
    side: THREE.DoubleSide,
    depthTest: false,
    depthWrite: false,
  });
  material.outputNode = Fn(() => {
    const offset = positionWorld.xz.sub(reveal.position2Uniform).div(reveal.scale).toVar();
    const tide = reveal.distanceFrom(positionWorld.xz).toVar();
    tide.lessThan(reveal.distance).discard();
    const foamWidth = reveal.distance.clamp(0, 1).mul(reveal.thickness).max(FOAM.minimumWidth);
    const foam = tide.sub(reveal.distance).div(foamWidth).oneMinus().clamp(0, 1);
    return vec4(mix(seaColor(offset, ticker.elapsedUniform), color(FOAM.color), foam), 1);
  })();
  return material;
}

export function tideWaveGeometry(): THREE.PlaneGeometry {
  return new THREE.PlaneGeometry(WAVE.width, WAVE.height);
}

function crestAt(along: FloatNode, time: FloatNode): FloatNode {
  return along.mul(TWO_PI).mul(WAVE.crests).sub(time).sin().mul(WAVE.amplitude).mul(along.mul(PI).sin());
}

function inside(distance: FloatNode, pixel: FloatNode): FloatNode {
  return distance.div(pixel).clamp(0, 1);
}

function boatShape(completion: FloatNode, time: FloatNode): FloatNode {
  const dx = positionGeometry.x.sub(completion.sub(0.5).mul(WAVE.width)).toVar();
  const dy = positionGeometry.y.sub(crestAt(completion, time)).toVar();
  const pixel = fwidth(positionGeometry.x).max(WAVE.minimumAntialias).toVar();
  const depth = dy
    .add(BOAT.keel)
    .div(BOAT.keel + BOAT.deck)
    .clamp(0, 1);
  const hullHalf = mix(float(BOAT.hull * BOAT.keelRatio), float(BOAT.hull), depth);
  const hullHeight = dy.add(BOAT.keel).min(float(BOAT.deck).sub(dy));
  const hull = inside(hullHalf.sub(dx.abs()), pixel).mul(inside(hullHeight, pixel));
  const rise = dy.sub(BOAT.deck).div(BOAT.sail).toVar();
  const sailEdge = rise.oneMinus().mul(BOAT.sailWidth);
  const sailHeight = rise.min(rise.oneMinus()).mul(BOAT.sail);
  const sail = inside(dx.sub(BOAT.mast).min(sailEdge.sub(dx)), pixel).mul(inside(sailHeight, pixel));
  return hull.max(sail).mul(completion.smoothstep(0, BOAT.fadeIn));
}

function waveGradient(along: FloatNode): ColorNode {
  const warm = mix(color(WAVE.coral), color(WAVE.gold), along.mul(2).clamp(0, 1));
  return mix(warm, color(WAVE.teal), along.sub(0.5).mul(2).clamp(0, 1));
}

export function tideWaveMaterial(progress: FloatNode, opacity: FloatNode): THREE.MeshBasicNodeMaterial {
  const { ticker } = getGame();
  const drift = uniform(prefersReducedMotion() ? 0 : WAVE.speed);
  const material = new THREE.MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    side: THREE.DoubleSide,
  });
  material.outputNode = Fn(() => {
    const completion = progress.clamp(0, 1).toVar();
    const along = uv().x.toVar();
    const taper = along.mul(PI).sin().toVar();
    const time = ticker.elapsedUniform.mul(drift).toVar();
    const gap = positionGeometry.y.sub(crestAt(along, time)).toVar();
    const antialias = fwidth(gap).max(WAVE.minimumAntialias);
    const stroke = gap
      .abs()
      .smoothstep(WAVE.stroke, antialias.add(WAVE.stroke))
      .oneMinus()
      .mul(taper.smoothstep(0, WAVE.endFade));
    const filled = completion.sub(along).div(WAVE.softEdge).clamp(0, 1).toVar();
    const track = color(WAVE.teal).mul(WAVE.trackIntensity);
    const active = waveGradient(along).mul(WAVE.activeIntensity);
    const boat = boatShape(completion, time).toVar();
    const light = mix(mix(track, active, filled), color(BOAT.color).mul(BOAT.intensity), boat);
    const alpha = mix(float(WAVE.trackOpacity), float(WAVE.activeOpacity), filled).mul(stroke).max(boat);
    return vec4(light, alpha.mul(opacity));
  })();
  return material;
}
