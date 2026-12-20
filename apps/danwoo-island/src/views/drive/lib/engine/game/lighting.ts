import { renderGroup, uniform } from 'three/tsl';
import * as THREE from 'three/webgpu';

import { FRAME_UNIFORMS, packColor } from '@views/drive/lib/engine/game/frameUniforms';
import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { LocalLights } from '@views/drive/lib/engine/game/localLights';
import { QUALITY, type QualityLevel } from '@views/drive/lib/engine/game/quality';
import { cullUnreachableCasters } from '@views/drive/lib/engine/game/shadowReach';
import { TICK_ORDER } from '@views/drive/lib/engine/game/tickOrder';
import { SHADOW_ONLY_LAYER } from '@views/drive/lib/engine/game/world/shadowMerge';
import { TIDE_LAYER } from '@views/drive/lib/engine/game/world/tideLoading';

const SUN = { phi: 0.63, theta: 0.72, phiAmplitude: 0.62, thetaAmplitude: 1.25, cycleOffset: 0.35 } as const;
const SHADOW = { near: 1, bias: -0.001, normalBias: 0.1 } as const;
const SHADOW_MAP_SIZE = { [QUALITY.high]: 2048, [QUALITY.low]: 1024 } satisfies Record<QualityLevel, number>;
const SHADOW_RADIUS = { [QUALITY.high]: 5, [QUALITY.low]: 3 } satisfies Record<QualityLevel, number>;
const SHADOW_FRAME_INTERVAL = { [QUALITY.high]: 1, [QUALITY.low]: 2 } satisfies Record<QualityLevel, number>;
const OVERVIEW_SHADOW_DRIFT = 1;
const LIVE_SHADOW_BELOW = 0.3;
const FLIGHT_SHADOW_REACH = 1.4;
const SHADOW_REFIT = 0.05;
const FLIGHT_SHADOW_SHRINK = 0.85;
const LIGHT_INTENSITY = 5;
const LOWEST_SHADOW_RECEIVER = -3;
const THROTTLED_RESIZE_ORDER = 3;

export class Lighting {
  #shadowInterval = 1;
  #shadowFrame = 0;
  #shadowedLayers = 0;
  #shadowReach = 0;
  readonly #shadowedFrom = new THREE.Vector3(Infinity, Infinity, Infinity);
  readonly game = getGame();
  readonly spherical: THREE.Spherical;
  readonly direction = new THREE.Vector3();
  readonly directionUniform = FRAME_UNIFORMS.lightDirection.xyz;
  readonly colorUniform = FRAME_UNIFORMS.lightColor.xyz;
  readonly intensityUniform = FRAME_UNIFORMS.lightIntensity;
  readonly lightBounceEdgeLow = uniform(-1).setGroup(renderGroup);
  readonly lightBounceEdgeHigh = uniform(1).setGroup(renderGroup);
  readonly lightBounceDistance = uniform(1.5).setGroup(renderGroup);
  readonly lightBounceMultiplier = uniform(1).setGroup(renderGroup);
  readonly shadowColor = FRAME_UNIFORMS.shadowColor.xyz;
  readonly coreShadowEdgeLow = uniform(-0.25).setGroup(renderGroup);
  readonly coreShadowEdgeHigh = uniform(1).setGroup(renderGroup);
  readonly light = new THREE.DirectionalLight(0xffffff, LIGHT_INTENSITY);
  readonly local = new LocalLights();
  readonly glintColor = FRAME_UNIFORMS.glintColor;
  readonly plankton = FRAME_UNIFORMS.plankton;
  readonly seaShade = FRAME_UNIFORMS.seaShade;

  constructor() {
    const { radius } = this.game.view.optimalArea;
    this.spherical = new THREE.Spherical(radius + SHADOW.near, SUN.phi, SUN.theta);
    this.#aim();
    this.light.position.setFromSpherical(this.spherical);
    this.light.castShadow = true;
    this.light.layers.enable(TIDE_LAYER);
    this.light.shadow.camera.layers.enable(SHADOW_ONLY_LAYER);
    cullUnreachableCasters({
      renderer: this.game.rendering.renderer,
      shadowCamera: this.light.shadow.camera,
      viewCamera: this.game.view.camera,
      toLight: this.direction,
      lowestReceiver: LOWEST_SHADOW_RECEIVER,
    });
    this.game.scene.add(this.light, this.light.target);
    this.#fitShadow(radius);
    const mapSize = SHADOW_MAP_SIZE[this.game.quality.level];
    this.light.shadow.mapSize.set(mapSize, mapSize);
    this.#applyQuality(this.game.quality.level);

    this.game.quality.events.on('change', (level) => this.#applyQuality(level));
    this.game.ticker.events.on('tick', () => this.update(), TICK_ORDER.lighting);
    this.game.viewport.events.on('throttleChange', () => this.#fitShadow(this.#viewReach()), THROTTLED_RESIZE_ORDER);
  }

  update(): void {
    const angle = -(this.game.dayCycles.progress + SUN.cycleOffset) * Math.PI * 2;
    this.spherical.theta = SUN.theta + Math.sin(angle) * SUN.thetaAmplitude;
    this.spherical.phi = SUN.phi + Math.cos(angle) * 0.5 * SUN.phiAmplitude;
    this.#aim();

    const { view } = this.game;
    const center = view.overview.amount > 0 ? view.focusPoint.smoothedPosition : view.optimalArea.position;
    this.light.position.setFromSpherical(this.spherical).add(center);
    this.light.target.position.copy(center);
    this.light.target.position.y = 0;
    this.light.position.y -= center.y;
    packColor(FRAME_UNIFORMS.lightColor.value, this.game.dayCycles.colorOf('lightColor'));
    packColor(FRAME_UNIFORMS.shadowColor.value, this.game.dayCycles.colorOf('shadowColor'));
    this.intensityUniform.value = this.game.dayCycles.numberOf('lightIntensity');
    this.glintColor.value.copy(this.game.dayCycles.colorOf('glintColor'));
    this.plankton.value = this.game.dayCycles.numberOf('plankton');
    this.seaShade.value = this.game.dayCycles.numberOf('seaShade');
    this.local.update();
    this.#followView();
    this.#scheduleShadow();
  }

  #aim(): void {
    const { x, y, z } = this.direction.setFromSpherical(this.spherical).normalize();
    FRAME_UNIFORMS.lightDirection.value.set(x, y, z, 0);
  }

  #viewReach(): number {
    const { optimalArea, overview, spherical } = this.game.view;
    if (overview.amount === 0) return optimalArea.radius;
    return Math.min(optimalArea.radius, spherical.radius.current * FLIGHT_SHADOW_REACH);
  }

  #followView(): void {
    const reach = this.#viewReach();
    const hasChanged = Math.abs(reach - this.#shadowReach) > SHADOW_REFIT;
    if (!hasChanged) return;
    const isFlying = this.game.view.overview.amount > 0;
    const isStillCovered = reach < this.#shadowReach && reach > this.#shadowReach * FLIGHT_SHADOW_SHRINK;
    const canWait = isFlying && isStillCovered;
    if (!canWait) this.#fitShadow(reach);
  }

  #fitShadow(amplitude: number): void {
    const { shadow } = this.light;
    this.#shadowReach = amplitude;
    this.spherical.radius = amplitude + SHADOW.near;
    Object.assign(shadow.camera, {
      top: amplitude,
      right: amplitude,
      bottom: -amplitude,
      left: -amplitude,
      near: SHADOW.near,
      far: SHADOW.near + amplitude * 2,
    });
    shadow.bias = SHADOW.bias;
    shadow.normalBias = SHADOW.normalBias;
    shadow.camera.updateProjectionMatrix();
    shadow.needsUpdate = true;
  }

  #scheduleShadow(): void {
    const { shadow } = this.light;
    const isOverview = this.game.view.overview.amount > LIVE_SHADOW_BELOW;
    shadow.autoUpdate = !isOverview && this.#shadowInterval === 1;
    if (shadow.autoUpdate) return;
    if (isOverview) {
      if (this.#hasOverviewShadowDrifted()) shadow.needsUpdate = true;
      return;
    }
    this.#shadowFrame = (this.#shadowFrame + 1) % this.#shadowInterval;
    if (this.#shadowFrame === 0) shadow.needsUpdate = true;
  }

  #hasOverviewShadowDrifted(): boolean {
    const layers = this.game.view.camera.layers.mask;
    const hasDrifted =
      layers !== this.#shadowedLayers ||
      this.light.position.distanceToSquared(this.#shadowedFrom) > OVERVIEW_SHADOW_DRIFT ** 2;
    if (!hasDrifted) return false;
    this.#shadowedLayers = layers;
    this.#shadowedFrom.copy(this.light.position);
    return true;
  }

  #applyQuality(level: QualityLevel): void {
    this.light.shadow.radius = SHADOW_RADIUS[level];
    this.#shadowInterval = SHADOW_FRAME_INTERVAL[level];
    this.light.shadow.needsUpdate = true;
  }
}
