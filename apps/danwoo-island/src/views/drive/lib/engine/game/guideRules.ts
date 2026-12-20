import { nearestSpot, type Spot } from '@views/drive/lib/engine/game/respawnAim';
import { isRecord, parseJson } from '@views/drive/lib/engine/game/utilities/json';

export const GUIDE_STORAGE_KEY = 'danwoo-island-guide';
const VERSION = 2;
const LEGACY_VERSION = 1;

export const GUIDE_STEP = { drive: 'drive', interact: 'interact', map: 'map' } as const;
export type GuideStep = (typeof GUIDE_STEP)[keyof typeof GUIDE_STEP];
export const GUIDE_STEPS: readonly GuideStep[] = [GUIDE_STEP.drive, GUIDE_STEP.interact, GUIDE_STEP.map];
const SHOW_ORDER: readonly GuideStep[] = [GUIDE_STEP.drive, GUIDE_STEP.map, GUIDE_STEP.interact];

export const GUIDE_TRIGGER = { driveDistance: 3, mapStamps: 2, mapSeconds: 60, strayDistance: 25 } as const;

export interface GuideSignals {
  readonly traveled: number;
  readonly interactions: number;
  readonly hasOpenedMap: boolean;
  readonly stamps: number;
  readonly seconds: number;
  readonly hasStrayed: boolean;
}

type SeenHints = ReadonlySet<GuideStep>;

const isGuideStep = (value: unknown): value is GuideStep => GUIDE_STEPS.some((step) => step === value);

function legacySeen(step: unknown, isShown: unknown): GuideStep[] | null {
  const isStepIndex = typeof step === 'number' && Number.isInteger(step) && step >= 0 && step <= GUIDE_STEPS.length;
  const isLegacy = isStepIndex && typeof isShown === 'boolean';
  if (!isLegacy) return null;
  return GUIDE_STEPS.slice(0, isShown ? step + 1 : step);
}

function storedSeen(value: unknown): GuideStep[] | null {
  if (!isRecord(value)) return null;
  const { version, seen, step, isShown } = value;
  if (version === LEGACY_VERSION) return legacySeen(step, isShown);
  const isCurrent = version === VERSION && Array.isArray(seen);
  return isCurrent ? seen.filter(isGuideStep) : null;
}

export function parseGuide(raw: string | null): Set<GuideStep> {
  if (raw === null) return new Set();
  return new Set(storedSeen(parseJson(raw)) ?? GUIDE_STEPS);
}

export function serializeGuide(seen: SeenHints): string {
  return JSON.stringify({ version: VERSION, seen: GUIDE_STEPS.filter((step) => seen.has(step)) });
}

export function isSatisfied(step: GuideStep, signals: GuideSignals): boolean {
  if (step === GUIDE_STEP.drive) return signals.traveled > GUIDE_TRIGGER.driveDistance;
  if (step === GUIDE_STEP.interact) return signals.interactions > 0;
  return signals.hasOpenedMap;
}

function isDue(step: GuideStep, seen: SeenHints, signals: GuideSignals): boolean {
  if (step === GUIDE_STEP.drive) return true;
  if (step === GUIDE_STEP.interact) return isSatisfied(GUIDE_STEP.drive, signals);
  const hasWandered = signals.hasStrayed || signals.seconds >= GUIDE_TRIGGER.mapSeconds;
  const hasCollected = seen.has(GUIDE_STEP.interact) && signals.stamps >= GUIDE_TRIGGER.mapStamps;
  return hasWandered || hasCollected;
}

export function satisfiedHints(seen: SeenHints, signals: GuideSignals): GuideStep[] {
  return GUIDE_STEPS.filter((step) => !seen.has(step) && isSatisfied(step, signals));
}

export function nextHint(seen: SeenHints, signals: GuideSignals): GuideStep | null {
  const isWaiting = (step: GuideStep): boolean => !seen.has(step) && !isSatisfied(step, signals);
  return SHOW_ORDER.find((step) => isWaiting(step) && isDue(step, seen, signals)) ?? null;
}

export function shouldReplace(active: GuideStep, next: GuideStep | null, signals: GuideSignals): boolean {
  return active === GUIDE_STEP.interact && next === GUIDE_STEP.map && signals.hasStrayed;
}

export interface GuidePlace extends Spot {
  readonly name: string;
  readonly isCore?: boolean;
}

export function pickGuideTarget<T extends GuidePlace>(
  car: Spot,
  places: readonly T[],
  visited: ReadonlySet<string>,
): T | null {
  const unvisited = places.filter(({ name }) => !visited.has(name));
  const core = unvisited.filter(({ isCore }) => isCore);
  return nearestSpot(car, core.length > 0 ? core : unvisited);
}

export function hasStrayedFrom(startDistance: number, distance: number): boolean {
  return distance > startDistance + GUIDE_TRIGGER.strayDistance;
}
