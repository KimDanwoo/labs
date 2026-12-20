import { NEAR_DISTANCE } from '@views/drive/lib/engine/game/pointProximity';

export interface Spot {
  readonly x: number;
  readonly z: number;
}

export interface Pose extends Spot {
  readonly rotation: number;
}

export interface PointIdentity {
  readonly text: string;
  readonly place?: string;
}

export interface LabelledSpot extends Spot, PointIdentity {
  readonly reach?: number;
}

export interface Target extends Spot {
  readonly radius: number;
  readonly standoff: number;
  readonly reach?: number;
  readonly label?: string;
}

interface PointOwner {
  readonly pointKey?: string;
  readonly pointText?: string;
}

interface TargetSource extends PointOwner {
  readonly name?: string;
  readonly standoff?: number;
  readonly landmark?: Target;
}

export const ARRIVAL = { standoff: 4.5, pointRadius: 3.2, reachInset: 0.6 } as const;
const ARRIVAL_SEARCH = {
  turns: [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.4, -1.4, 1.75, -1.75, 2.1, -2.1, 2.45, -2.45, 2.8, -2.8, Math.PI],
  shifts: [0, -0.6, 1.2, 2.4],
} as const;

export const distanceBetween = (a: Spot, b: Spot): number => Math.hypot(a.x - b.x, a.z - b.z);

export function nearestSpot<T extends Spot>(origin: Spot, spots: readonly T[]): T | null {
  const isCloser = (spot: T, best: T | null): boolean =>
    best === null || distanceBetween(origin, spot) < distanceBetween(origin, best);
  return spots.reduce<T | null>((best, spot) => (isCloser(spot, best) ? spot : best), null);
}

export function isOwnPoint({ pointKey, pointText }: PointOwner, { text, place }: PointIdentity): boolean {
  if (pointKey !== undefined) return place === pointKey;
  return place === undefined && text === pointText;
}

function placePoints(source: TargetSource, points: readonly LabelledSpot[]): LabelledSpot[] {
  return points.filter((point) => isOwnPoint(source, point));
}

function pointTarget(point: LabelledSpot, standoff: number = ARRIVAL.standoff): Target {
  const reach = point.reach ?? NEAR_DISTANCE;
  const gap = Math.min(standoff, reach - ARRIVAL.reachInset);
  return { x: point.x, z: point.z, radius: ARRIVAL.pointRadius, standoff: gap, reach, label: point.text };
}

export function placeTarget(source: TargetSource, respawn: Spot, points: readonly LabelledSpot[]): Target | null {
  const point = nearestSpot(respawn, placePoints(source, points));
  if (!point) return source.landmark ?? null;
  return pointTarget(point, source.standoff);
}

export function unresolvedPlaces(sources: readonly TargetSource[], points: readonly LabelledSpot[]): string[] {
  const isResolved = (source: TargetSource): boolean =>
    placePoints(source, points).length > 0 || source.landmark !== undefined;
  return sources.filter((source) => !isResolved(source)).map(({ name }) => name ?? '');
}

function facing(target: Target, rotation: number, gap: number): Pose {
  return { x: target.x - Math.cos(rotation) * gap, z: target.z + Math.sin(rotation) * gap, rotation };
}

export function arrivalPose(respawn: Pose, target: Target | null, approach?: number): Pose {
  if (!target) return respawn;
  if (approach !== undefined) return facing(target, approach, target.standoff);
  const distance = distanceBetween(respawn, target);
  if (distance === 0) return respawn;
  const rotation = Math.atan2(respawn.z - target.z, target.x - respawn.x);
  return facing(target, rotation, Math.min(distance, target.standoff));
}

export function arrivalCandidates(respawn: Pose, target: Target | null, approach?: number): Pose[] {
  const base = arrivalPose(respawn, target, approach);
  const gap = target ? distanceBetween(base, target) : 0;
  const isInPlace = !target || gap === 0;
  if (isInPlace) return [base];
  const limit = target.reach ?? Infinity;
  const gaps = ARRIVAL_SEARCH.shifts.map((shift) => gap + shift).filter((distance) => distance > 0 && distance < limit);
  return ARRIVAL_SEARCH.turns.flatMap((turn) => gaps.map((distance) => facing(target, base.rotation + turn, distance)));
}

export function reachPoses(target: Target): Pose[] {
  return arrivalCandidates(facing(target, 0, target.standoff), target);
}

export function unreachablePoints<T extends LabelledSpot>(points: readonly T[], isClear: (pose: Pose) => boolean): T[] {
  return points.filter((point) => !reachPoses(pointTarget(point)).some(isClear));
}
