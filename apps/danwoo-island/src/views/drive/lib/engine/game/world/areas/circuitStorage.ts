import { isRecord, parseJson } from '@views/drive/lib/engine/game/utilities/json';
import { readStored, removeStored, writeStored } from '@views/drive/lib/engine/game/utilities/storage';
import { roundToMillisecond } from '@views/drive/lib/engine/game/utilities/time';
import { GHOST, GHOST_MAX_VALUES } from '@views/drive/lib/engine/game/world/areas/circuitGhost';

export interface BestRun {
  readonly time: number;
  readonly splits: readonly number[];
  readonly ghost: readonly number[] | null;
}

const STORAGE_KEY = 'danwoo-island:circuit-best:v2';
const RETIRED_STORAGE_KEY = 'danwoo-island:circuit-best:v1';
export const LAP_TIME = { min: 10, max: 3600 } as const;
const MAX_SPLITS = 64;
const WORLD_BOUND = 1000;
const POSITION_VALUES = 3;
const ROTATION_SLACK = 1.01;

function isNumberList(value: unknown, maxLength: number): value is number[] {
  if (!Array.isArray(value)) return false;
  if (value.length > maxLength) return false;
  return value.every((item) => typeof item === 'number' && Number.isFinite(item));
}

function isGhostValue(value: number, index: number): boolean {
  const isPosition = index % GHOST.stride < POSITION_VALUES;
  const bound = isPosition ? WORLD_BOUND * GHOST.positionScale : ROTATION_SLACK * GHOST.rotationScale;
  return Math.abs(value) <= bound;
}

function parseGhost(value: unknown): number[] | null {
  if (!isNumberList(value, GHOST_MAX_VALUES)) return null;
  const isWellFormed = value.length >= GHOST.stride * 2 && value.length % GHOST.stride === 0;
  if (!isWellFormed) return null;
  return value.every(isGhostValue) ? value : null;
}

function parseSplits(value: unknown, time: number): number[] {
  if (!isNumberList(value, MAX_SPLITS)) return [];
  const isOrdered = value.every((split, index) => split >= (value[index - 1] ?? 0) && split <= time);
  return isOrdered ? value : [];
}

export function parseBestRun(raw: string | null): BestRun | null {
  if (!raw) return null;
  const data = parseJson(raw);
  if (!isRecord(data)) return null;
  const { time } = data;
  const isValidTime = typeof time === 'number' && time >= LAP_TIME.min && time <= LAP_TIME.max;
  if (!isValidTime) return null;
  return { time, splits: parseSplits(data.splits, time), ghost: parseGhost(data.ghost) };
}

export function serializeBestRun({ time, splits, ghost }: BestRun): string {
  return JSON.stringify({ time: roundToMillisecond(time), splits: splits.map(roundToMillisecond), ghost });
}

export function loadBestRun(): BestRun | null {
  removeStored(RETIRED_STORAGE_KEY);
  return parseBestRun(readStored(STORAGE_KEY));
}

export function saveBestRun(run: BestRun): void {
  writeStored(STORAGE_KEY, serializeBestRun(run));
}

export function clearBestRun(): void {
  removeStored(STORAGE_KEY);
}
