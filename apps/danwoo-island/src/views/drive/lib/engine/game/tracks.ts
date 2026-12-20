import {
  atan,
  cos,
  float,
  Fn,
  mul,
  positionGeometry,
  screenUV,
  sign,
  sin,
  texture,
  uniform,
  uv,
  varying,
  vec2,
  vec3,
  vec4,
} from 'three/tsl';
import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { TICK_ORDER } from '@views/drive/lib/engine/game/tickOrder';

type TrackChannel = 'r' | 'g' | 'b';

const RESOLUTION = 512;
const AREA_SIZE = 40;
const CAMERA_HEIGHT = 5;
const SUBDIVISIONS = 128;
const RGBA = 4;
const TIME_THROTTLE = 1 / 30;
const DISTANCE_THROTTLE = 0.2;
const UNRENDERED = -1;
const CHANNEL_COLOR = { r: [1, 0, 0], g: [0, 1, 0], b: [0, 0, 1] } as const satisfies Record<
  TrackChannel,
  readonly number[]
>;

interface TrackLook {
  readonly data: THREE.DataTexture;
  readonly thickness: number;
  readonly color: THREE.Vector3;
}

const trackLooks = new WeakMap<THREE.Object3D, TrackLook>();
let sharedMaterial: THREE.MeshBasicNodeMaterial | null = null;

function lookOf(object: THREE.Object3D | null): TrackLook | undefined {
  return object ? trackLooks.get(object) : undefined;
}

function trackMaterial(firstData: THREE.DataTexture): THREE.MeshBasicNodeMaterial {
  if (sharedMaterial) return sharedMaterial;
  const material = new THREE.MeshBasicNodeMaterial({
    depthTest: false,
    transparent: true,
    blending: THREE.AdditiveBlending,
  });
  const sampleData = (at: THREE.Node<'vec2'>): THREE.TextureNode =>
    texture(firstData, at).onObjectUpdate(({ object }) => lookOf(object)?.data);
  const trackData = varying(vec4());
  const thicknessUniform = uniform(1).onObjectUpdate(({ object }) => lookOf(object)?.thickness);
  const channelColor = uniform(new THREE.Vector3()).onObjectUpdate(({ object }) => lookOf(object)?.color);
  material.positionNode = Fn(() => {
    const fragmentSize = float(1).div(SUBDIVISIONS);
    const ratio = uv().x.sub(fragmentSize.mul(0.5));
    trackData.assign(sampleData(vec2(ratio, 0.5)));
    const previous = sampleData(vec2(ratio.sub(fragmentSize), 0.5));
    const angle = atan(trackData.z.sub(previous.z), trackData.x.sub(previous.x));
    const side = sign(positionGeometry.y)
      .mul(-1)
      .mul(Math.PI * 0.5);
    const offset = vec2(cos(angle.add(side)), sin(angle.add(side))).mul(thicknessUniform);
    return vec3(trackData.x.add(offset.x), trackData.y, trackData.z.add(offset.y));
  })();
  material.outputNode = Fn(() => {
    const endAlpha = uv().x.smoothstep(0.5, 1).oneMinus();
    const startAlpha = uv().x.smoothstep(0, 0.05);
    const screenEdgeAlpha = mul(
      screenUV.x.remapClamp(0, 0.2, 0, 1),
      screenUV.x.remapClamp(0.8, 1, 1, 0),
      screenUV.y.remapClamp(0, 0.2, 0, 1),
      screenUV.y.remapClamp(0.8, 1, 1, 0),
    );
    const trackEdgeAlpha = uv().y.sub(0.5).abs().mul(2).oneMinus();
    const alpha = endAlpha.mul(startAlpha).mul(trackData.a).mul(trackEdgeAlpha).mul(screenEdgeAlpha);
    return vec4(channelColor, alpha);
  })();
  sharedMaterial = material;
  return material;
}

export class Track {
  readonly game = getGame();
  readonly mesh: THREE.Mesh;
  readonly #data = new Float32Array(SUBDIVISIONS * RGBA);
  readonly #dataTexture = new THREE.DataTexture(this.#data, SUBDIVISIONS, 1, THREE.RGBAFormat, THREE.FloatType);
  readonly #lastPosition = new THREE.Vector3(Infinity, Infinity, Infinity);
  readonly #head = new Float32Array(RGBA);
  #lastTime = 0;
  version = 0;

  constructor(thickness = 1, channel: TrackChannel = 'r') {
    const geometry = new THREE.PlaneGeometry(1, 1, SUBDIVISIONS, 1).translate(0.5, 0, 0);
    this.mesh = new THREE.Mesh(geometry, trackMaterial(this.#dataTexture));
    this.mesh.frustumCulled = false;
    trackLooks.set(this.mesh, {
      data: this.#dataTexture,
      thickness,
      color: new THREE.Vector3(...CHANNEL_COLOR[channel]),
    });
  }

  update(position: THREE.Vector3, isTouching: boolean): void {
    this.#head[0] = position.x;
    this.#head[1] = position.y;
    this.#head[2] = position.z;
    this.#head[3] = isTouching ? 1 : 0;
    const isUnchanged = this.#head.every((value, index) => value === this.#data[index]);
    if (isUnchanged) return;
    const elapsed = this.game.ticker.elapsed;
    const isDue =
      elapsed - this.#lastTime > TIME_THROTTLE && this.#lastPosition.distanceTo(position) > DISTANCE_THROTTLE;
    if (isDue) {
      this.#data.copyWithin(RGBA, 0, (SUBDIVISIONS - 1) * RGBA);
      this.#lastTime = elapsed;
      this.#lastPosition.copy(position);
    }
    this.#data.set(this.#head, 0);
    this.#dataTexture.needsUpdate = true;
    this.version += 1;
  }
}

export class Tracks {
  readonly game = getGame();
  readonly size = AREA_SIZE;
  readonly halfSize = AREA_SIZE / 2;
  readonly focusPoint = new THREE.Vector2();
  readonly renderTarget = new THREE.RenderTarget(RESOLUTION, RESOLUTION, {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    wrapS: THREE.ClampToEdgeWrapping,
    wrapT: THREE.ClampToEdgeWrapping,
  });
  readonly #scene = new THREE.Scene();
  readonly #tracks = new Set<Track>();
  readonly #renderedFocus = new THREE.Vector2(Infinity, Infinity);
  #renderedVersion = UNRENDERED;
  readonly #camera = new THREE.OrthographicCamera(
    -AREA_SIZE / 2,
    AREA_SIZE / 2,
    AREA_SIZE / 2,
    -AREA_SIZE / 2,
    0.1,
    10,
  );

  constructor() {
    this.#camera.position.y = CAMERA_HEIGHT;
    this.#camera.rotation.x = -Math.PI * 0.5;
    this.#scene.add(this.#camera);
    this.game.ticker.events.on('tick', () => this.update(), TICK_ORDER.tracks);
  }

  add(track: Track): Track {
    this.#scene.add(track.mesh);
    this.#tracks.add(track);
    this.#renderedVersion = UNRENDERED;
    return track;
  }

  remove(track: Track): void {
    this.#scene.remove(track.mesh);
    this.#tracks.delete(track);
    this.#renderedVersion = UNRENDERED;
  }

  update(): void {
    let version = 0;
    for (const track of this.#tracks) version += track.version;
    const isSettled = version === this.#renderedVersion && this.focusPoint.equals(this.#renderedFocus);
    if (isSettled) return;
    this.#renderedVersion = version;
    this.#renderedFocus.copy(this.focusPoint);
    this.#camera.position.x = this.focusPoint.x;
    this.#camera.position.z = this.focusPoint.y;
    const { renderer } = this.game.rendering;
    const state = THREE.RendererUtils.resetRendererState(renderer, THREE.RendererUtils.saveRendererState(renderer));
    renderer.setRenderTarget(this.renderTarget);
    renderer.render(this.#scene, this.#camera);
    renderer.setRenderTarget(null);
    THREE.RendererUtils.restoreRendererState(renderer, state);
  }
}
