import { color, Fn, max, mix, renderGroup, texture, uniform, vec2, vec3 } from 'three/tsl';
import * as THREE from 'three/webgpu';

import { FRAME_UNIFORMS } from '@views/drive/lib/engine/game/frameUniforms';
import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { TICK_ORDER } from '@views/drive/lib/engine/game/tickOrder';

type Vec2Node = THREE.Node<'vec2'>;
type Vec4Node = THREE.Node<'vec4'>;

const SUBDIVISION = 128;
const SIZE = 192;
const UV_SCALE = 1.5;
const GRADIENT_HEIGHT = 16;
const GRADIENT = [
  { stop: 0.1, value: '#f2d7a5' },
  { stop: 0.3, value: '#42c9c6' },
  { stop: 0.9, value: '#14658b' },
] as const;
const GRASS_COLOR = '#6cbf47';
const OPEN_SEA = { fadeFrom: 0.46, depth: 1 } as const;

function gradientTexture(): THREE.Texture {
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = GRADIENT_HEIGHT;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('2D canvas is not supported');
  const gradient = context.createLinearGradient(0, 0, 0, GRADIENT_HEIGHT);
  for (const { stop, value } of GRADIENT) gradient.addColorStop(stop, value);
  context.fillStyle = gradient;
  context.fillRect(0, 0, 1, GRADIENT_HEIGHT);
  const result = new THREE.Texture(canvas);
  result.colorSpace = THREE.SRGBColorSpace;
  result.needsUpdate = true;
  return result;
}

export class Terrain {
  readonly game = getGame();
  readonly size = SIZE;
  readonly subdivision = SUBDIVISION;
  readonly colors = GRADIENT;
  readonly grassColorUniform = uniform(color(GRASS_COLOR)).setGroup(renderGroup);
  readonly #tracksDelta = FRAME_UNIFORMS.tracksDelta;
  readonly #gradient = gradientTexture();

  readonly terrainNode = Fn(([position]: [Vec2Node]): Vec4Node => {
    const { tracks } = this.game;
    const coordinate = position.div(SUBDIVISION).div(UV_SCALE).add(0.5);
    const data = texture(this.game.texture('terrainTexture'), coordinate);
    const offshore = coordinate.sub(0.5).abs();
    const beyond = max(offshore.x, offshore.y).smoothstep(OPEN_SEA.fadeFrom, 0.5);
    data.rgb.assign(mix(data.rgb, vec3(0, 0, OPEN_SEA.depth), beyond));
    const groundTrack = texture(
      tracks.renderTarget.texture,
      position.sub(-tracks.halfSize).sub(this.#tracksDelta).div(tracks.size),
    );
    data.a.assign(groundTrack.r.clamp(0, 1));
    return data;
  });

  readonly sandNode = (terrainData: Vec4Node): THREE.Node<'vec3'> =>
    texture(this.#gradient, vec2(0, terrainData.b.oneMinus())).rgb;

  readonly colorNode = Fn(
    ([terrainData]: [Vec4Node]): THREE.Node<'vec3'> =>
      mix(this.sandNode(terrainData), this.grassColorUniform, terrainData.g).rgb,
  );

  constructor() {
    this.game.ticker.events.on('tick', () => this.update(), TICK_ORDER.terrain);
  }

  update(): void {
    this.#tracksDelta.value.set(this.game.tracks.focusPoint.x, this.game.tracks.focusPoint.y);
  }
}
