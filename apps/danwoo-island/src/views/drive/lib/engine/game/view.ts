import gsap from 'gsap';
import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { introCenter } from '@views/drive/lib/engine/game/introCenter';
import { QUALITY, type QualityLevel } from '@views/drive/lib/engine/game/quality';
import { TICK_ORDER } from '@views/drive/lib/engine/game/tickOrder';
import { clamp, lerp, smoothstep } from '@views/drive/lib/engine/game/utilities/maths';
import { prefersReducedMotion } from '@views/drive/lib/engine/game/utilities/reducedMotion';
import {
  calmAt,
  frameAreas,
  portraitSideShare,
  type AreaFrame,
  type FramedArea,
} from '@views/drive/lib/engine/game/view/areaFraming';
import { CameraRoll } from '@views/drive/lib/engine/game/view/cameraRoll';
import { Cinematic } from '@views/drive/lib/engine/game/view/cinematic';
import { OptimalArea } from '@views/drive/lib/engine/game/view/optimalArea';
import { frameOverview, type OverviewFrame, type ScreenInsets } from '@views/drive/lib/engine/game/view/overviewFrame';
import { SpeedLines } from '@views/drive/lib/engine/game/view/speedLines';
import {
  AREA_MARGIN,
  CAMERA,
  FOCUS,
  FRAMING,
  IDEAL_RATIO,
  LEAD,
  OVERVIEW,
  PITCH_EASE_SECONDS,
  SPHERICAL,
  THROTTLED_RESIZE_ORDER,
  ZOOM,
  type FocusPoint,
  type Spherical,
  type Zoom,
} from '@views/drive/lib/engine/game/view/viewConfig';
import {
  createSpherical,
  damping,
  followTarget,
  listenFocusActions,
  listenMapDrag,
  listenZoom,
  nudgeZoom,
  panWithGamepad,
  smoothFocus,
} from '@views/drive/lib/engine/game/view/viewControls';

export class View {
  readonly game = getGame();
  readonly position = new THREE.Vector3();
  delta = new THREE.Vector3();
  ratioOverflow = 0;
  flightLift = 0;
  readonly focusPoint: FocusPoint;
  readonly zoom: Zoom = { baseRatio: ZOOM.base, ratio: ZOOM.base, smoothedRatio: ZOOM.base, toggle: 0, toggleLast: -1 };
  readonly #depthProbe = new THREE.Vector3();
  readonly spherical: Spherical;
  readonly roll = new CameraRoll();
  readonly camera: THREE.PerspectiveCamera;
  readonly defaultCamera: THREE.PerspectiveCamera;
  readonly optimalArea = new OptimalArea();
  readonly cinematic: Cinematic;
  readonly speedLines: SpeedLines;
  readonly overview: { amount: number; radius: number; yaw: number; pitch: number } = {
    amount: 0,
    radius: OVERVIEW.radius,
    yaw: 0,
    pitch: 0,
  };
  #isOverviewWide = false;
  readonly areas: FramedArea[] = [];
  readonly areaFrame: AreaFrame = { x: 0, z: 0, amount: 0 };
  isLanding = false;

  constructor() {
    this.#updateRatioOverflow();
    const center = introCenter(this.game.respawns);
    this.focusPoint = {
      trackedPosition: center.clone(),
      trackedVelocity: new THREE.Vector3(),
      lead: new THREE.Vector2(),
      isTracking: false,
      position: center.clone(),
      smoothedPosition: center.clone(),
      magnet: { active: false, multiplier: FOCUS.magnetMultiplier },
    };
    this.spherical = createSpherical(SPHERICAL.phiByQuality[this.game.quality.level], this.zoom.smoothedRatio);

    this.camera = new THREE.PerspectiveCamera(CAMERA.fov, this.game.viewport.ratio, CAMERA.near, CAMERA.far);
    this.camera.position.copy(this.spherical.offset);
    this.defaultCamera = this.camera.clone();
    this.game.scene.add(this.camera, this.defaultCamera);
    this.cinematic = new Cinematic(this.camera);
    this.speedLines = new SpeedLines(this.game.ticker.elapsedScaledUniform);
    this.game.scene.add(this.speedLines.mesh);

    listenFocusActions(this);
    listenZoom(this);
    listenMapDrag(this);
    this.game.ticker.events.on('tick', () => this.update(), TICK_ORDER.view);
    this.update();
    this.game.viewport.events.on('change', () => this.resize());
    this.game.viewport.events.on('throttleChange', () => this.#measureOptimalArea(), THROTTLED_RESIZE_ORDER);
    this.game.quality.events.on('change', (level) => this.#easePitch(level));
  }

  frameArea(center: THREE.Vector3, radius: number): void {
    this.areas.push({ x: center.x, z: center.z, radius });
  }

  #easePitch(level: QualityLevel): void {
    const duration = prefersReducedMotion() ? 0 : PITCH_EASE_SECONDS;
    gsap.to(this.spherical, { phi: SPHERICAL.phiByQuality[level], duration, ease: 'sine.inOut', overwrite: true });
  }

  resize(): void {
    this.#updateRatioOverflow();
    const aspect = this.game.viewport.width / this.game.viewport.height;
    for (const camera of [this.camera, this.defaultCamera]) {
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    }
  }

  update(): void {
    const { delta } = this.game.ticker;
    panWithGamepad(this, delta);
    followTarget(this.focusPoint, delta, prefersReducedMotion() ? 0 : LEAD.seconds);
    this.#frameArea(delta);
    this.focusPoint.position.y = this.flightLift;
    const focusSpeed = smoothFocus(this.focusPoint, delta);
    this.#updateZoom(focusSpeed, delta);
    this.#placeCamera();
    this.cinematic.blendInto(this.defaultCamera);
    this.camera.position.copy(this.defaultCamera.position);
    this.camera.quaternion.copy(this.defaultCamera.quaternion);
    this.camera.updateMatrixWorld();
    this.defaultCamera.updateMatrixWorld();
    if (this.optimalArea.needsUpdate) this.#measureOptimalArea();
    this.optimalArea.follow(this.focusPoint.position, this.focusPoint.smoothedPosition);
    this.speedLines.update(this.camera, delta);
  }

  #frameArea(delta: number): void {
    const { focusPoint, areaFrame } = this;
    const calm = this.game.inputs.filters.has('racing') ? 0 : calmAt(focusPoint.trackedVelocity.length());
    const isFramingCar = focusPoint.isTracking || this.isLanding;
    const sideShare = portraitSideShare(this.game.viewport.ratio);
    const target = frameAreas(focusPoint.trackedPosition, isFramingCar ? this.areas : [], { calm, sideShare });
    const ease = damping(FRAMING.smoothing, delta);
    areaFrame.x = lerp(areaFrame.x, target.x, ease);
    areaFrame.z = lerp(areaFrame.z, target.z, ease);
    areaFrame.amount = lerp(areaFrame.amount, target.amount, ease);
    if (!focusPoint.isTracking) return;
    focusPoint.position.x += areaFrame.x;
    focusPoint.position.z += areaFrame.z;
  }

  landingFocus(target: THREE.Vector3): THREE.Vector3 {
    const { trackedPosition } = this.focusPoint;
    return target.set(trackedPosition.x + this.areaFrame.x, 0, trackedPosition.z + this.areaFrame.z);
  }

  #updateRatioOverflow(): void {
    this.ratioOverflow = Math.max(1, IDEAL_RATIO / this.game.viewport.ratio) - 1;
  }

  enterOverview(radius: number): void {
    this.overview.radius = radius;
    this.#isOverviewWide = true;
    this.game.viewport.events.trigger('throttleChange');
  }

  leaveOverview(): void {
    if (!this.#isOverviewWide) return;
    this.#isOverviewWide = false;
    this.game.viewport.events.trigger('throttleChange');
  }

  frameOverview(points: readonly THREE.Vector3[], insets: ScreenInsets, yaw = this.overview.yaw): OverviewFrame {
    const { width, height } = this.game.viewport;
    return frameOverview({
      points,
      phi: OVERVIEW.phi,
      theta: SPHERICAL.theta + yaw,
      fov: CAMERA.fov,
      width,
      height,
      insets,
    });
  }

  #radiusAt(ratio: number): number {
    const max = SPHERICAL.radius.max + this.ratioOverflow * SPHERICAL.nonIdealRatioOffset;
    return lerp(SPHERICAL.radius.min, max, 1 - ratio);
  }

  #updateZoom(focusSpeed: number, delta: number): void {
    if (this.zoom.toggle !== 0) nudgeZoom(this.zoom, this.zoom.toggle * ZOOM.toggleSpeed * delta);
    const speedRatio = smoothstep(focusSpeed, ZOOM.speedEdge.min, ZOOM.speedEdge.max);
    const isSpeedZoom =
      this.focusPoint.isTracking && this.game.quality.level === QUALITY.high && !prefersReducedMotion();
    const speedPull = isSpeedZoom ? ZOOM.speedAmplitude * speedRatio : 0;
    const areaPull = FRAMING.zoom * this.areaFrame.amount;
    const altitudePull = ZOOM.altitudeAmplitude * clamp(this.flightLift / ZOOM.altitudeRange, 0, 1);
    this.zoom.ratio = Math.max(ZOOM.floor, this.zoom.baseRatio + speedPull + areaPull + altitudePull);
    this.zoom.smoothedRatio = lerp(this.zoom.smoothedRatio, this.zoom.ratio, damping(ZOOM.smoothing, delta));
  }

  depthOf(position: THREE.Vector3): number {
    return -this.#depthProbe.copy(position).applyMatrix4(this.camera.matrixWorldInverse).z;
  }

  #placeCamera(): void {
    const { spherical, defaultCamera, focusPoint } = this;
    const driveRadius = this.#radiusAt(this.zoom.smoothedRatio);
    const { amount } = this.overview;
    spherical.radius.current = lerp(driveRadius, this.overview.radius, amount);
    const phi = lerp(spherical.phi, OVERVIEW.phi, Math.max(amount, this.overview.pitch));
    const theta = spherical.theta + this.overview.yaw;
    spherical.offset.setFromSphericalCoords(spherical.radius.current, phi, theta);
    this.#applyClipping(amount);
    this.position.copy(focusPoint.smoothedPosition).add(spherical.offset);
    this.delta = this.position.clone().sub(defaultCamera.position);
    defaultCamera.position.copy(this.position);
    defaultCamera.rotation.set(0, 0, 0);
    defaultCamera.lookAt(focusPoint.smoothedPosition);
    defaultCamera.rotation.z += this.roll.advance(this.game.ticker.deltaScaled);
  }

  #applyClipping(amount: number): void {
    const near = lerp(CAMERA.near, this.overview.radius * OVERVIEW.nearRatio, amount);
    const far = lerp(CAMERA.far, this.overview.radius * OVERVIEW.farRatio, amount);
    const isUnchangedRange = this.defaultCamera.near === near && this.defaultCamera.far === far;
    if (isUnchangedRange) return;
    for (const camera of [this.camera, this.defaultCamera]) {
      camera.near = near;
      camera.far = far;
      camera.updateProjectionMatrix();
    }
  }

  #measureOptimalArea(): void {
    const camera = this.defaultCamera;
    const savedPosition = camera.position.clone();
    const savedQuaternion = camera.quaternion.clone();
    const radius = this.#isOverviewWide ? this.overview.radius : this.#radiusAt(ZOOM.floor) * AREA_MARGIN;
    const phi = this.#isOverviewWide ? OVERVIEW.phi : SPHERICAL.phiByQuality[this.game.quality.level];
    camera.position.setFromSphericalCoords(radius, phi, this.spherical.theta + this.overview.yaw);
    camera.lookAt(new THREE.Vector3());
    camera.updateProjectionMatrix();
    camera.updateWorldMatrix(false, false);
    this.optimalArea.measure(camera);
    camera.position.copy(savedPosition);
    camera.quaternion.copy(savedQuaternion);
  }
}
