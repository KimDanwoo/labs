import { REGION, type Region } from '@views/walk/model/world/world';
import * as THREE from 'three';

const DRY_PATCH = new THREE.Vector4(-1, -1, 0.01, 0.01);
const DRY_GROUND = [DRY_PATCH, DRY_PATCH];

const WET_GROUND: Partial<Record<Region, THREE.Vector4[]>> = {
  [REGION.shops]: [new THREE.Vector4(0.345, 0.609, 0.052, 0.015), new THREE.Vector4(0.81, 0.633, 0.058, 0.014)],
  [REGION.busStop]: [new THREE.Vector4(0.365, 0.685, 0.101, 0.032), new THREE.Vector4(0.664, 0.805, 0.067, 0.032)],
  [REGION.river]: [new THREE.Vector4(0.21, 0.706, 0.027, 0.018), new THREE.Vector4(0.18, 0.85, 0.044, 0.021)],
  [REGION.shallows]: [new THREE.Vector4(0.36, 0.779, 0.055, 0.018), new THREE.Vector4(0.474, 0.894, 0.07, 0.022)],
};

export function puddlesFor(region: Region): THREE.Vector4[] {
  return WET_GROUND[region] ?? DRY_GROUND;
}

export const AFTER_RAIN_GLSL = `
  uniform float afterRain;
  uniform vec4 puddles[2];

  float puddleRadius(vec2 p, vec4 bounds) {
    vec2 local = (p - bounds.xy) / bounds.zw;
    float edge = .095 * sin(local.x * 9. + local.y * 4.) +
      .06 * sin(local.y * 11. - local.x * 7.);
    return length(local) + edge;
  }

  vec3 wetRoad(vec3 ground, vec2 uv) {
    if (afterRain < .001) return ground;
    vec2 painting = vec2(uv.x, 1. - uv.y);
    float radius = min(puddleRadius(painting, puddles[0]), puddleRadius(painting, puddles[1]));
    if (radius > 1.2) return ground;
    float bank = 1. - smoothstep(.93, 1.2, radius);
    float pool = 1. - smoothstep(.65, 1.02, radius);
    float ripple = sin(painting.y * 260. + painting.x * 31. - time * 1.3);
    vec3 sky = texture2D(map, vec2(clamp(uv.x + ripple * .012, .01, .99), .94)).rgb;
    vec3 sheen = mix(vec3(.26, .37, .43), sky, .45);
    ground *= 1. - bank * afterRain * .17;
    return mix(ground, sheen + ground * .15, pool * afterRain * (.32 + .09 * ripple));
  }
`;
