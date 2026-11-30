import { angleDelta } from '@views/walk/lib/motion';
import {
  SCHOOL_REGION,
  type SchoolmateId,
  type SchoolmateSpec,
  type SchoolRegion,
} from '@views/walk/model/schoolmateRoster';
import { canWalk } from '@views/walk/model/world/movement';
import { findRoute } from '@views/walk/model/world/routing';
import { type Point, type Region } from '@views/walk/model/world/world';

export type Schoolmate = {
  position: Point;
  path: readonly Point[];
  nextStop: number;
  wait: number;
  heading: number;
  nextHeading: number;
  travel: number;
  speed: number;
};
const MAX_STEP_SECONDS = 0.05;
const ARRIVAL_DISTANCE = 0.001;
const PERSONAL_SPACE = 2.5;
const WALK_ACCELERATION = 12;
const TURN_SPEED = 12;
const SLOWDOWN_DISTANCE = 2.4;
const MIN_APPROACH_SPEED = 0.3;
const REST_VARIATION = [1, 1.6, 0.7, 1.25] as const;
export const GREETING_DISTANCE = 5.5;
const GREETING_SPACE = 4.7;
const MIN_GREETING_SPACE = 3.7;
const MIN_GREETING_SIDE_SPACE = 3.2;
const BALL_PLAY_DISTANCE = 14;
const REST_SPACING = 4.4;

export function schoolmateRestRoute({ player, friend }: { player: Point; friend: Point }): Point[] | null {
  const side = player.x < friend.x ? -1 : 1;
  return (
    [side, -side]
      .map((direction) => ({ x: friend.x + direction * REST_SPACING, z: friend.z }))
      .filter((spot) => canWalk(spot.x, spot.z, SCHOOL_REGION.yard))
      .map((spot) => findRoute(player, spot, SCHOOL_REGION.yard))
      .find((path) => path.length > 0) ?? null
  );
}

export function schoolmatePlayPosition({ player, friend }: { player: Point; friend: Point }): Point | null {
  const distance = Math.abs(player.x - friend.x);
  const isPassingDistance = distance >= 12 && distance <= 18 && Math.abs(player.z - friend.z) < 2;
  if (isPassingDistance) return player;
  const side = player.x < friend.x ? -1 : 1;
  return (
    [side, -side]
      .map((direction) => ({ x: friend.x + direction * BALL_PLAY_DISTANCE, z: friend.z }))
      .find(
        (point) =>
          canWalk(point.x, point.z, SCHOOL_REGION.yard) && findRoute(player, point, SCHOOL_REGION.yard).length > 0,
      ) ?? null
  );
}

export function schoolmateGreetingPosition({
  player,
  friend,
  region,
}: {
  player: Point;
  friend: Point;
  region: Region;
}): Point | null {
  const dx = player.x - friend.x;
  const dz = player.z - friend.z;
  const distance = Math.hypot(dx, dz);
  const isClearOfFriend = distance >= MIN_GREETING_SPACE && Math.abs(dx) >= MIN_GREETING_SIDE_SPACE;
  if (isClearOfFriend) return player;
  const side = dx < 0 ? -1 : 1;
  const directions = [
    { x: side, z: 0 },
    { x: -side, z: 0 },
    { x: distance ? dx / distance : 1, z: distance ? dz / distance : 0 },
    { x: 0, z: 1 },
    { x: 0, z: -1 },
  ];
  return (
    directions
      .map((direction) => ({ x: friend.x + direction.x * GREETING_SPACE, z: friend.z + direction.z * GREETING_SPACE }))
      .find((point) => canWalk(point.x, point.z, region) && findRoute(player, point, region).length > 0) ?? null
  );
}

export function nearestSchoolmate(
  standing: readonly (Point & { id: SchoolmateId })[],
  player: Point,
): SchoolmateId | null {
  let nearest: SchoolmateId | null = null;
  let distance = GREETING_DISTANCE;
  for (const friend of standing) {
    const nextDistance = Math.hypot(friend.x - player.x, friend.z - player.z);
    if (nextDistance >= distance) continue;
    nearest = friend.id;
    distance = nextDistance;
  }
  return nearest;
}

export function schoolRegion(region: Region): SchoolRegion | null {
  return Object.values(SCHOOL_REGION).find((value) => value === region) ?? null;
}

export function turnSchoolmate(heading: number, goal: number, dt: number): number {
  return heading + angleDelta(heading, goal) * (1 - Math.exp(-dt * TURN_SPEED));
}

function stopHeading(spec: SchoolmateSpec, region: SchoolRegion, stop: number, fallback: number): number {
  return region === SCHOOL_REGION.yard ? (spec.yardGaze[stop] ?? fallback) : fallback;
}

export function createSchoolmate(spec: SchoolmateSpec, region: SchoolRegion): Schoolmate {
  const [position, destination] = spec.stops[region];
  const nextHeading = stopHeading(spec, region, 0, Math.atan2(destination.x - position.x, destination.z - position.z));
  return {
    position: { ...position },
    path: findRoute(position, destination, region),
    nextStop: 1,
    wait: spec.restSeconds,
    heading: nextHeading,
    nextHeading,
    travel: 0,
    speed: 0,
  };
}

export function advanceSchoolmate(
  state: Schoolmate,
  options: { spec: SchoolmateSpec; region: SchoolRegion; dt: number; isStill: boolean; player: Point },
): Schoolmate {
  const { spec, region, isStill, player } = options;
  const dt = Math.max(0, Math.min(MAX_STEP_SECONDS, options.dt));
  const resting = { ...state, travel: 0, speed: 0 };
  if (!dt) return resting;
  if (isStill) return resting;
  if (state.wait > 0) {
    return {
      ...resting,
      heading: turnSchoolmate(state.heading, state.nextHeading, dt),
      wait: Math.max(0, state.wait - dt),
    };
  }
  const path = state.path.filter(
    (point, index) =>
      index > 0 || Math.hypot(point.x - state.position.x, point.z - state.position.z) > ARRIVAL_DISTANCE,
  );
  const target = path[0];
  if (!target) {
    const stops = spec.stops[region];
    const nextStop = (state.nextStop + 1) % stops.length;
    const destination = stops[nextStop];
    return {
      ...resting,
      nextStop,
      path: destination ? findRoute(state.position, destination, region) : [],
      nextHeading: stopHeading(spec, region, state.nextStop, state.heading),
      wait: spec.restSeconds * (REST_VARIATION[state.nextStop % REST_VARIATION.length] ?? 1),
    };
  }
  const dx = target.x - state.position.x;
  const dz = target.z - state.position.z;
  const distance = Math.hypot(dx, dz);
  const perspective = Math.min(1, Math.max(0.45, (state.position.z - 15) / 70));
  const destination = path.at(-1) ?? target;
  const distanceToStop = Math.hypot(destination.x - state.position.x, destination.z - state.position.z);
  const approach = Math.max(MIN_APPROACH_SPEED, Math.min(1, distanceToStop / SLOWDOWN_DISTANCE));
  const speed = Math.min(state.speed + WALK_ACCELERATION * dt, spec.speed * approach);
  const travel = Math.min(distance, speed * perspective * dt);
  const position = { x: state.position.x + (dx / distance) * travel, z: state.position.z + (dz / distance) * travel };
  const playerDistance = Math.hypot(position.x - player.x, position.z - player.z);
  const isApproachingPlayer = playerDistance < Math.hypot(state.position.x - player.x, state.position.z - player.z);
  const shouldKeepDistance = playerDistance < PERSONAL_SPACE && isApproachingPlayer;
  if (shouldKeepDistance) return resting;
  return {
    ...state,
    path,
    position,
    heading: turnSchoolmate(state.heading, Math.atan2(dx, dz), dt),
    travel: travel / perspective,
    speed,
  };
}
