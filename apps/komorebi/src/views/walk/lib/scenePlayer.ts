import { SCHOOL_REST_HEADING } from '@views/walk/config/schoolmate';
import { createBedRest } from '@views/walk/lib/bedRest';
import { constrainCameraAxis } from '@views/walk/lib/cameraBounds';
import { FISHING_PHASE } from '@views/walk/lib/fishing';
import { keyboardDirection } from '@views/walk/lib/input';
import { lampGlowAt } from '@views/walk/lib/nightLights';
import { CHILD_SIZE, characterScale, sceneX, sceneY } from '@views/walk/lib/perspective';
import { settle } from '@views/walk/lib/renderBudget';
import type { SceneContext } from '@views/walk/lib/sceneContext';
import type { WalkState } from '@views/walk/lib/walkState';
import { BALL_PHASE, BALL_ROLE } from '@views/walk/model/ballGame';
import { DESTINATIONS } from '@views/walk/model/world/landmarks';
import { movePlayer } from '@views/walk/model/world/movement';
import { scenicSeat } from '@views/walk/model/world/scenicPlaces';
import { surfaceAt } from '@views/walk/model/world/surfaces';
import { HOME_BED } from '@views/walk/model/world/world';
import * as THREE from 'three';

const CAMERA_EPSILON = 0.01;
const LANDING_LOUDNESS = 1.6;
const NEAREST_SCALE = characterScale(100);
const RUN_SPEED = 24;
const SPRINT_SPEED = 36;
const SOCIAL_WALK_SPEED = 9;
const GREETING_REPLY_DELAY = 0.18;
const SEATED_CAMERA_ZOOM = 1.09;
const SEATED_CAMERA_DIP = 3;

export type Stride = { walking: boolean; sprinting: boolean; frameTravel: number };
export type BedRestFrame = NonNullable<ReturnType<ReturnType<typeof createBedRest>['update']>>;

const isNextWaypointReached = (state: WalkState): boolean =>
  state.route.length > 0 &&
  Math.hypot(state.route[0]!.x - state.position.x, state.route[0]!.z - state.position.z) < 0.02;

function dropReachedWaypoints(state: WalkState) {
  while (isNextWaypointReached(state)) state.route.shift();
}
function clearArrivedDestination(state: WalkState) {
  const isDestinationHere =
    state.destination && DESTINATIONS.find((p) => p.id === state.destination)?.region === state.region;
  if (isDestinationHere) state.destination = null;
}
function steerAlongRoute(state: WalkState) {
  dropReachedWaypoints(state);
  const next = state.route[0];
  if (!next) {
    clearArrivedDestination(state);
    return null;
  }
  const routeDistance = Math.hypot(next.x - state.position.x, next.z - state.position.z);
  return {
    dx: (next.x - state.position.x) / routeDistance,
    dz: (next.z - state.position.z) / routeDistance,
    routeDistance,
  };
}
function cameraFraming(state: WalkState, camera: THREE.OrthographicCamera, dt: number) {
  const isSeated = state.isObserving && scenicSeat(state.region) !== undefined;
  const isRestView = isSeated && !state.reducedMotion;
  const cameraLag = state.reducedMotion ? 100 : 3;
  const targetZoom = isRestView ? SEATED_CAMERA_ZOOM : 1;
  const zoom = settle(THREE.MathUtils.damp(camera.zoom, targetZoom, cameraLag, dt), targetZoom, CAMERA_EPSILON);
  if (zoom !== camera.zoom) {
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
  }
  return {
    isRestView,
    cameraLag,
    isZooming: zoom !== targetZoom,
    halfWidth: state.halfWidth / zoom,
    halfHeight: state.halfHeight / zoom,
  };
}
function followCameraFor(
  state: WalkState,
  { camera, child, schoolmates }: SceneContext['parts'],
  dt: number,
  size: number,
) {
  const { isRestView, cameraLag, isZooming, halfWidth, halfHeight } = cameraFraming(state, camera, dt);
  const maxX = Math.max(0, 60 - halfWidth);
  const maxY = Math.max(0, 40 - halfHeight);
  const friend = schoolmates.standing.find((friend) => friend.id === state.greetingId);
  const focusX = friend ? (child.position.x + sceneX(friend.x)) / 2 : child.position.x;
  const shouldFollowX = isRestView || halfWidth < 35;
  const cameraX = THREE.MathUtils.clamp(shouldFollowX ? focusX : 0, -maxX, maxX);
  const dip = isRestView ? SEATED_CAMERA_DIP : 0;
  const cameraY = state.ballFrame
    ? -maxY
    : THREE.MathUtils.clamp(Math.min(0, child.position.y + halfHeight - 7) - dip, -maxY, maxY);
  const characterHeight = 10.4 * size;
  const characterHalfWidth = 3.9 * size;
  const keepX = (x: number) =>
    constrainCameraAxis(x, halfWidth, 60, child.position.x - characterHalfWidth, child.position.x + characterHalfWidth);
  const keepY = (y: number) =>
    constrainCameraAxis(y, halfHeight, 40, child.position.y - 1, child.position.y + characterHeight);
  const targetX = keepX(cameraX);
  const targetY = keepY(cameraY);
  camera.position.x = keepX(
    settle(THREE.MathUtils.damp(camera.position.x, targetX, cameraLag, dt), targetX, CAMERA_EPSILON),
  );
  camera.position.y = keepY(
    settle(THREE.MathUtils.damp(camera.position.y, targetY, cameraLag, dt), targetY, CAMERA_EPSILON),
  );
  return camera.position.x !== targetX || camera.position.y !== targetY || isZooming;
}
function pace(state: WalkState, isSprinting: boolean): number {
  if (state.paused) return SOCIAL_WALK_SPEED;
  return isSprinting ? SPRINT_SPEED : RUN_SPEED;
}

function animateActivity(state: WalkState, character: SceneContext['parts']['character'], walking: boolean) {
  character.setFishingPose({ frame: state.fishingFrame, elapsed: state.fishingAge, isStill: state.reducedMotion });
  const isIdleRest = !state.fishingFrame && state.paused && !walking;
  if (isIdleRest) character.setCompanionPose({ age: state.companionAge, isStill: state.reducedMotion });
  const shouldGreet = state.greetingId !== null && !state.ballFrame && !state.isRestingWithFriend && !walking;
  if (shouldGreet) {
    character.setGreetingPose({ age: state.greetingAge - GREETING_REPLY_DELAY, isStill: state.reducedMotion });
  }
  character.setBallPose({
    game: walking ? null : state.ballFrame,
    role: BALL_ROLE.player,
    heading: state.heading,
    isStill: state.reducedMotion,
  });
}

export function createPlayerMotion({ container, state, parts, options: { onStep } }: SceneContext) {
  const { character, child, bedRest, shadow, shadowMat, jump, slide, keys } = parts;
  function canPlayerMove() {
    const isSocialApproach = state.greetingId !== null && state.route.length > 0;
    const canApproach = isSocialApproach && (!state.ballFrame || state.ballFrame.phase === BALL_PHASE.ready);
    return !state.paused || canApproach;
  }
  function isSprinting() {
    return !state.paused && (keys.has('shift') || state.touchSprint);
  }
  function stepPlayer(dx: number, dz: number, dt: number, routeDistance: number, isKeyboard: boolean) {
    const perspective = THREE.MathUtils.clamp((state.position.z - 15) / 70, 0.45, 1);
    const speed = state.moveSpeed * Math.max(perspective, 0.75);
    const step = Math.min(speed * dt, routeDistance);
    const next = movePlayer(state.position, dx * step, dz * step, state.region, isKeyboard ? slide : undefined);
    const moved = Math.hypot(next.x - state.position.x, next.z - state.position.z);
    const isMoving = moved > 0.0001;
    if (isMoving) state.heading = Math.atan2(next.x - state.position.x, next.z - state.position.z);
    state.position = next;
    const isStuckOnRoute = moved < 0.0001 && state.route.length && dt > 0;
    if (isStuckOnRoute) {
      state.route = [];
      state.destination = null;
    }
    return { isMoving, frameTravel: moved / Math.max(perspective, 0.45) };
  }
  function walk(dt: number) {
    const canMove = canPlayerMove();
    let { dx, dz } = keyboardDirection(keys);
    const keyboardWalking = Math.hypot(dx, dz) > 0;
    const shouldStopRoute = !keyboardWalking || !canMove;
    if (shouldStopRoute) {
      slide.direction = null;
      slide.input = null;
    }
    let routeDistance = Infinity;
    const shouldSteer = canMove && !keyboardWalking;
    const steer = shouldSteer ? steerAlongRoute(state) : null;
    if (steer) ({ dx, dz, routeDistance } = steer);
    const sprinting = isSprinting();
    const magnitude = Math.hypot(dx, dz);
    const isWalking = magnitude > 0 && canMove;
    const targetSpeed = pace(state, sprinting);
    state.moveSpeed = THREE.MathUtils.damp(state.moveSpeed, isWalking ? targetSpeed : 0, 24, dt);
    if (!isWalking) return { walking: isWalking, sprinting, frameTravel: 0 };
    const { isMoving, frameTravel } = stepPlayer(dx / magnitude, dz / magnitude, dt, routeDistance, keyboardWalking);
    return { walking: isMoving, sprinting, frameTravel };
  }
  function fishingHeading() {
    const isShowingCatch = state.fishingFrame?.phase === FISHING_PHASE.caught && state.fishingAge > 0.8;
    if (isShowingCatch) return 0;
    return Math.PI / 2;
  }
  function characterTiming(rest: BedRestFrame | null, walking: boolean, frameTravel: number, dt: number) {
    if (rest) return { dt, travel: rest.walking ? dt * 6 : 0 };
    const isFrozen = state.paused && !state.fishingFrame && !walking;
    return { dt: isFrozen ? 0 : dt, travel: jump.height > 0 ? frameTravel * 0.2 : frameTravel };
  }
  function characterHeading({ rest, walking }: { rest: BedRestFrame | null; walking: boolean }) {
    if (state.fishingFrame) return fishingHeading();
    if (rest) return rest.heading;
    if (walking) return state.heading;
    if (state.isRestingWithFriend) return SCHOOL_REST_HEADING;
    const friend = parts.schoolmates.standing.find((entry) => entry.id === state.greetingId);
    if (!friend) return state.heading;
    state.heading = Math.atan2(friend.x - state.position.x, friend.z - state.position.z);
    return state.heading;
  }
  function animateCharacter(dt: number, { walking, frameTravel }: Stride) {
    const scale = characterScale(state.position.z);
    const size = scale * CHILD_SIZE;
    const rest = state.sleeping
      ? bedRest.update(state.darkness, lampGlowAt(state.region, HOME_BED), state.reducedMotion)
      : null;
    const timing = characterTiming(rest, walking, frameTravel, dt);
    const isSitting = state.isObserving && scenicSeat(state.region) !== undefined;
    child.scale.setScalar(size);
    character.setOpacity(rest?.opacity ?? 1);
    const { hasStepped } = character.update({
      dt: timing.dt,
      travel: timing.travel,
      heading: characterHeading({ rest, walking }),
      isWalking: rest?.walking ?? walking,
      isRunning: !state.paused || Boolean(rest?.walking),
      isStill: state.reducedMotion,
      isSitting,
      jumpHeight: jump.height + state.fishingLift,
      landing: jump.landing,
    });
    animateActivity(state, character, walking);
    return { scale, size, rest, hasStepped };
  }
  function placeCharacter(scale: number, size: number, rest: BedRestFrame | null) {
    const seat = state.isObserving ? scenicSeat(state.region) : undefined;
    const visualPosition = rest?.point ?? seat?.point ?? state.position;
    child.position.set(
      sceneX(visualPosition.x),
      sceneY(visualPosition.z) + jump.height * scale + state.fishingLift * size,
      2,
    );
    shadow.position.set(child.position.x + scale * 0.3, sceneY(visualPosition.z) - 0.08, 1);
    const shadowSize = 1 - Math.min((jump.height + state.fishingLift) * 0.12, 0.3);
    shadow.scale.set(3.8 * size * shadowSize, 1.1 * size * shadowSize, 1);
    shadowMat.opacity = (rest?.opacity ?? 1) * (1 - Math.min(jump.height * 0.22, 0.55));
  }
  function playFootfall(hasLanded: boolean, scale: number) {
    const surface = surfaceAt(state.position, state.region);
    container.dataset.surface = surface;
    onStep(surface, ((hasLanded ? LANDING_LOUDNESS : 1) * scale) / NEAREST_SCALE);
  }
  const followCamera = (dt: number, size: number) => followCameraFor(state, parts, dt, size);
  return { walk, animateCharacter, placeCharacter, playFootfall, followCamera };
}
