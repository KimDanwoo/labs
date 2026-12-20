import {
  distanceBetween,
  isOwnPoint,
  type PointIdentity,
  type Spot,
  type Target,
} from '@views/drive/lib/engine/game/respawnAim';
import { isRecord, parseJson } from '@views/drive/lib/engine/game/utilities/json';

export const PASSPORT_STORAGE_KEY = 'danwoo-island-passport';
const VERSION = 2;
const LEGACY_VERSION = 1;

export const STAMP_INTERVAL = 0.25;

export const MILESTONE = { stamp: 'stamp', coreComplete: 'coreComplete', complete: 'complete' } as const;
export type Milestone = (typeof MILESTONE)[keyof typeof MILESTONE];

export type Stamps = Readonly<Record<string, number | null>>;

interface PassportPlace {
  readonly respawnName: string;
  readonly isCore?: boolean;
  readonly pointKey?: string;
  readonly pointText?: string;
}

export interface StampSpot extends Target {
  readonly name: string;
}

export interface PassportProgress {
  readonly count: number;
  readonly total: number;
  readonly coreCount: number;
  readonly coreTotal: number;
  readonly isComplete: boolean;
  readonly isCoreComplete: boolean;
}

function stampedAt(value: unknown): number | null {
  const isTime = typeof value === 'number' && Number.isFinite(value) && value > 0;
  return isTime ? value : null;
}

function storedStamps(data: Record<string, unknown>): Record<string, unknown> | null {
  const { version, stamps } = data;
  const isCurrent = version === VERSION && isRecord(stamps);
  if (isCurrent) return stamps;
  const isLegacy = version === LEGACY_VERSION && Array.isArray(stamps);
  if (!isLegacy) return null;
  const names = stamps.filter((name): name is string => typeof name === 'string');
  return Object.fromEntries(names.map((name) => [name, null]));
}

export function parseStamps(raw: string | null, placeNames: readonly string[]): Stamps {
  const data = raw ? parseJson(raw) : null;
  const stored = isRecord(data) ? storedStamps(data) : null;
  if (!stored) return {};
  const known = placeNames.filter((name) => Object.hasOwn(stored, name));
  return Object.fromEntries(known.map((name) => [name, stampedAt(stored[name])]));
}

export function serializeStamps(stamps: Stamps): string {
  return JSON.stringify({ version: VERSION, stamps });
}

function earlier(a: number | null, b: number | null): number | null {
  if (a === null) return b;
  if (b === null) return a;
  return Math.min(a, b);
}

export function mergeStamps(mine: Stamps, theirs: Stamps): Stamps {
  const merged: Record<string, number | null> = { ...theirs };
  for (const [name, at] of Object.entries(mine)) {
    merged[name] = Object.hasOwn(theirs, name) ? earlier(at, theirs[name] ?? null) : at;
  }
  return merged;
}

export function passportProgress(places: readonly PassportPlace[], stamps: Stamps): PassportProgress {
  const core = places.filter(({ isCore }) => isCore);
  const isStamped = ({ respawnName }: PassportPlace): boolean => Object.hasOwn(stamps, respawnName);
  const count = places.filter(isStamped).length;
  const coreCount = core.filter(isStamped).length;
  return {
    count,
    total: places.length,
    coreCount,
    coreTotal: core.length,
    isComplete: count === places.length,
    isCoreComplete: coreCount === core.length,
  };
}

export function stampMilestone(before: PassportProgress, after: PassportProgress): Milestone {
  const hasJustCompleted = after.isComplete && !before.isComplete;
  const hasJustCompletedCore = after.isCoreComplete && !before.isCoreComplete;
  if (hasJustCompleted) return MILESTONE.complete;
  return hasJustCompletedCore ? MILESTONE.coreComplete : MILESTONE.stamp;
}

export const HOLD_BACK_MARGIN = 8;

export function spotsWithin(spots: readonly StampSpot[], player: Spot, margin = 0): string[] {
  return spots.filter((spot) => distanceBetween(spot, player) < spot.radius + margin).map(({ name }) => name);
}

export function holdBackAround(spots: readonly StampSpot[], held: ReadonlySet<string>, player: Spot): Set<string> {
  return new Set([...held, ...spotsWithin(spots, player, HOLD_BACK_MARGIN)]);
}

export function stillHeld(spots: readonly StampSpot[], held: ReadonlySet<string>, player: Spot): Set<string> {
  return new Set(spotsWithin(spots, player, HOLD_BACK_MARGIN).filter((name) => held.has(name)));
}

export function stampableHere(spots: readonly StampSpot[], held: ReadonlySet<string>, player: Spot): string[] {
  return spotsWithin(spots, player).filter((name) => !held.has(name));
}

export function placesOfPoint(places: readonly PassportPlace[], point: PointIdentity): string[] {
  return places.filter((place) => isOwnPoint(place, point)).map(({ respawnName }) => respawnName);
}

export function latestStamp(stamps: Stamps): string | null {
  let latest: string | null = null;
  let latestAt = -Infinity;
  for (const [name, at] of Object.entries(stamps)) {
    const time = at ?? 0;
    if (time <= latestAt) continue;
    latest = name;
    latestAt = time;
  }
  return latest;
}
