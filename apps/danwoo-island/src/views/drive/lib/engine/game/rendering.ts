import { bloom } from 'three/addons/tsl/display/BloomNode.js';
import { add, pass, screenUV, smoothstep } from 'three/tsl';
import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import {
  anchorOf,
  distanceTo,
  exposeBand,
  exposeWholeScene,
  framedAnchors,
  hideFramebufferReaders,
  largestFirst,
  onlyAnchors,
  planBands,
  rankedAnchors,
  rootOf,
  visibleAnchors,
  warmShadowPipelines,
  type Restore,
} from '@views/drive/lib/engine/game/preRenderer';
import { QUALITY, type QualityLevel } from '@views/drive/lib/engine/game/quality';
import { TICK_ORDER } from '@views/drive/lib/engine/game/tickOrder';
import { framesFor, nextFrame } from '@views/drive/lib/engine/game/utilities/animationFrames';
import { overviewRenderObject } from '@views/drive/lib/engine/game/view/overviewLod';
import { setStartupStage, STARTUP } from '@views/drive/lib/engine/islandStartup';

const MAX_ANTIALIAS_PIXEL_RATIO = 1.25;
const BLOOM = {
  threshold: 0.92,
  strength: 0.32,
  radius: 0.6,
  smoothWidth: 0.5,
  resolutionByQuality: { [QUALITY.high]: 0.5, [QUALITY.low]: 0.25 },
} as const;
const VIGNETTE = { start: 0.42, end: 0.82, strength: 0.13 } as const;
const WORLD_LAYER = 0;
const VISIBLE_BANDS = 4;
const NEAREST_BAND = 0;
const UNPLANNED = -1;
const LANDING_RADIUS = 40;
const FOLLOW_BATCHES = 7;
const CAR_LOOKAHEAD = 20;
const BATCH_TIMEOUT_MS = 10_000;
const OTHER_QUALITY = { [QUALITY.high]: QUALITY.low, [QUALITY.low]: QUALITY.high } as const;
const keepScene = (): Restore => () => undefined;
const bandIndices = (count: number): number[] => Array.from({ length: count }, (_, band) => band);

type RenderObjectFunction = Parameters<THREE.WebGPURenderer['setRenderObjectFunction']>[0];

interface Sortable {
  renderOrder: number | null;
}

const byRenderOrder = (a: Sortable, b: Sortable): number => (a.renderOrder ?? 0) - (b.renderOrder ?? 0);

export class Rendering {
  readonly game = getGame();
  readonly renderer: THREE.WebGPURenderer;
  #pipeline: THREE.RenderPipeline | null = null;
  #pipelines: Record<QualityLevel, THREE.RenderPipeline> | null = null;
  #warmPipeline: THREE.RenderPipeline | null = null;
  #scenePass: ReturnType<typeof pass> | null = null;
  #compiling = 0;
  #overviewFilter: ReturnType<typeof overviewRenderObject> = null;
  #isFilteringOverview = false;
  #isGating = false;
  #isGated = false;
  readonly #compiled = new WeakSet<THREE.Object3D>();
  readonly #frustum = new THREE.Frustum();
  readonly #projectionView = new THREE.Matrix4();
  readonly #carFocus = new THREE.Vector3();
  #hasReportedCompileError = false;

  constructor() {
    const { viewport } = this.game;
    this.renderer = new THREE.WebGPURenderer({
      canvas: this.game.canvasElement,
      powerPreference: 'high-performance',
      forceWebGL: false,
      antialias: viewport.pixelRatio < MAX_ANTIALIAS_PIXEL_RATIO,
    });
    this.renderer.sortObjects = false;
    this.renderer.shadowMap.enabled = true;
    this.renderer.setOpaqueSort(byRenderOrder);
    this.renderer.setTransparentSort(byRenderOrder);
    this.renderer.domElement.classList.add('experience');
    this.#announceDeviceLoss();
    this.resize();
  }

  #announceDeviceLoss(): void {
    const reportLoss = this.renderer.onDeviceLost.bind(this.renderer);
    this.renderer.onDeviceLost = (info) => {
      reportLoss(info);
      setStartupStage(STARTUP.lost);
    };
  }

  async setRenderer(): Promise<void> {
    this.renderer.setAnimationLoop((timestamp) => this.game.ticker.update(timestamp));
    await this.renderer.init();
  }

  start(): void {
    this.game.ticker.events.on('tick', () => this.render(), TICK_ORDER.rendering);
    this.game.viewport.events.on('change', () => this.resize());
  }

  setPostprocessing(): void {
    const camera = this.game.view.camera;
    if (!camera) throw new Error('View camera is not ready');
    const scenePass = pass(this.game.scene, camera);
    const sceneColor = scenePass.getTextureNode('output');
    const bloomPass = bloom(sceneColor);
    bloomPass.threshold.value = BLOOM.threshold;
    bloomPass.strength.value = BLOOM.strength;
    bloomPass.radius.value = BLOOM.radius;
    bloomPass.smoothWidth.value = BLOOM.smoothWidth;
    const edge = smoothstep(VIGNETTE.start, VIGNETTE.end, screenUV.sub(0.5).length());
    const vignette = edge.mul(VIGNETTE.strength).oneMinus();
    const pipelines = {
      [QUALITY.high]: new THREE.RenderPipeline(this.renderer, add(sceneColor, bloomPass).mul(vignette)),
      [QUALITY.low]: new THREE.RenderPipeline(this.renderer, sceneColor.mul(vignette)),
    } satisfies Record<QualityLevel, THREE.RenderPipeline>;

    const applyQuality = (level: QualityLevel): void => {
      bloomPass.setResolutionScale(BLOOM.resolutionByQuality[level]);
      this.#pipeline = pipelines[level];
    };
    applyQuality(this.game.quality.level);
    this.game.quality.events.on('change', applyQuality);
    this.#pipelines = pipelines;
    this.#scenePass = scenePass;
    this.#overviewFilter = overviewRenderObject(this.renderer);
  }

  resize(): void {
    const { width, height, pixelRatio } = this.game.viewport;
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(pixelRatio);
  }

  render(): void {
    if (this.#compiling > 0) this.#resetLeakedCompileTarget();
    this.#filterOverview();
    this.#warmPipeline?.render();
    this.#warmPipeline = null;
    this.#pipeline?.render();
  }

  #filterOverview(): void {
    const isOverview = this.game.view.overview.amount > 0;
    const isGating = this.#isGating;
    const isUnchanged = isOverview === this.#isFilteringOverview && isGating === this.#isGated;
    if (isUnchanged) return;
    this.#isFilteringOverview = isOverview;
    this.#isGated = isGating;
    const filter = isOverview ? this.#overviewFilter : null;
    this.renderer.setRenderObjectFunction(isGating ? this.#gated(filter) : filter);
  }

  #gated(filter: RenderObjectFunction): RenderObjectFunction {
    const draw = filter ?? this.renderer.renderObject.bind(this.renderer);
    return (object, ...rest) => {
      if (this.#isCompiled(object)) draw(object, ...rest);
    };
  }

  #isCompiled(object: THREE.Object3D): boolean {
    const anchor = anchorOf(object);
    const isOutsideScene = rootOf(anchor) !== this.game.scene;
    return isOutsideScene || this.#compiled.has(anchor);
  }

  stopGating(): void {
    this.#isGating = false;
  }

  warmOtherQuality(): void {
    this.#warmPipeline = this.#pipelines?.[OTHER_QUALITY[this.game.quality.level]] ?? null;
  }

  async precompileVisible(onNearest: () => void, isRunningLate: () => boolean): Promise<void> {
    const { scene, view } = this.game;
    const loadingLayers = view.camera.layers;
    const bandOf = planBands(scene, {
      count: VISIBLE_BANDS,
      fallback: UNPLANNED,
      expose: hideFramebufferReaders,
      rank: largestFirst,
      isPlanned: (anchor) => !anchor.layers.test(loadingLayers),
    });
    const loadingAnchors = visibleAnchors(scene).filter((anchor) => anchor.layers.test(loadingLayers));
    for (const anchor of loadingAnchors) this.#compiled.add(anchor);
    this.#isGating = true;
    for (const band of bandIndices(VISIBLE_BANDS)) {
      const shouldLeaveRestToFollowBatches = band !== NEAREST_BAND && isRunningLate();
      if (shouldLeaveRestToFollowBatches) return;
      await this.#compileScene(() => exposeBand(scene, { expose: hideFramebufferReaders, bandOf, band }));
      if (band !== NEAREST_BAND) continue;
      warmShadowPipelines(this.renderer, scene, this.game.lighting.light);
      onNearest();
    }
  }

  async compileRemaining(landingSpot: THREE.Vector3, onLandingSpotReady: () => void): Promise<void> {
    try {
      const fromLanding = distanceTo(landingSpot);
      const isNearLanding = (anchor: THREE.Object3D): boolean =>
        this.#isPending(anchor) && fromLanding(anchor) <= LANDING_RADIUS;
      await this.#compileBatch(this.#pendingAnchors(fromLanding, isNearLanding));
      onLandingSpotReady();
      const batchSize = Math.ceil(this.#pendingAnchors(fromLanding).length / FOLLOW_BATCHES);
      let batch = this.#nextAroundCar(batchSize);
      while (batch.length > 0) {
        await nextFrame();
        await this.#compileBatch(batch);
        batch = this.#nextAroundCar(batchSize);
      }
    } finally {
      this.stopGating();
    }
  }

  #isPending(anchor: THREE.Object3D): boolean {
    return !this.#compiled.has(anchor);
  }

  #pendingAnchors(
    rank: (anchor: THREE.Object3D) => number,
    isPlanned = (anchor: THREE.Object3D): boolean => this.#isPending(anchor),
  ): THREE.Object3D[] {
    return rankedAnchors(this.game.scene, { expose: exposeWholeScene, rank, isPlanned });
  }

  #nextAroundCar(size: number): THREE.Object3D[] {
    const { position, forward } = this.game.physicalVehicle;
    this.#carFocus.copy(forward).setY(0).normalize().multiplyScalar(CAR_LOOKAHEAD).add(position);
    return this.#pendingAnchors(distanceTo(this.#carFocus)).slice(0, size);
  }

  async #compileBatch(batch: THREE.Object3D[]): Promise<void> {
    if (batch.length === 0) return;
    const anchors = new Set(batch);
    const bandOf = onlyAnchors(anchors);
    const expose = (): Restore => exposeBand(this.game.scene, { expose: exposeWholeScene, bandOf, band: 0 });
    try {
      await Promise.race([this.#compileScene(expose), framesFor(BATCH_TIMEOUT_MS)]);
    } catch (error) {
      this.#reportCompileErrorOnce(error);
    } finally {
      for (const anchor of anchors) this.#compiled.add(anchor);
    }
  }

  #reportCompileErrorOnce(error: unknown): void {
    if (this.#hasReportedCompileError) return;
    this.#hasReportedCompileError = true;
    reportError(error);
  }

  async #compileScene(expose: () => Restore): Promise<void> {
    const scenePass = this.#scenePass;
    if (!scenePass) return;
    const anchors: THREE.Object3D[] = [];
    await this.#track(
      this.#startCompile(scenePass, () => {
        const restore = expose();
        anchors.push(...framedAnchors(this.game.scene, this.#cameraFrustum()));
        return restore;
      }),
    );
    for (const anchor of anchors) this.#compiled.add(anchor);
  }

  #cameraFrustum(): THREE.Frustum {
    const { camera } = this.game.view;
    camera.updateMatrixWorld();
    this.#projectionView.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    return this.#frustum.setFromProjectionMatrix(this.#projectionView, camera.coordinateSystem, camera.reversedDepth);
  }

  async #track(compiled: Promise<void>): Promise<void> {
    this.#compiling += 1;
    try {
      await compiled;
    } finally {
      this.#compiling -= 1;
      if (this.#compiling === 0) this.#resetLeakedCompileTarget();
    }
  }

  #startCompile(scenePass: ReturnType<typeof pass>, expose: () => Restore): Promise<void> {
    const { layers } = this.game.view.camera;
    const shownLayers = layers.mask;
    let restore = keepScene();
    try {
      layers.enable(WORLD_LAYER);
      restore = expose();
      return scenePass.compileAsync(this.renderer);
    } finally {
      restore();
      layers.mask = shownLayers;
    }
  }

  #resetLeakedCompileTarget(): void {
    this.renderer.setRenderTarget(null);
    this.renderer.setMRT(null);
  }

  isWebGPU(): boolean {
    const { backend } = this.renderer;
    return 'isWebGPUBackend' in backend && backend.isWebGPUBackend === true;
  }
}
