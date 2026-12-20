import type { CSSProperties } from 'react';

import { FINALE_STAGGER, STAMP_LOOK, STAMP_RIM } from '@views/drive/config/passport';
import { STAMP_VIEWBOX } from '@views/drive/config/stampMarks';

interface StampLook {
  readonly turn: number;
  readonly pressure: number;
  readonly driftX: number;
  readonly driftY: number;
  readonly seed: number;
}

const FNV = { offset: 2166136261, prime: 16777619 } as const;
const UINT_RANGE = 4294967296;
const round = (value: number): number => Math.round(value * 100) / 100;

function seedOf(text: string): number {
  let hash = FNV.offset;
  for (const char of text) hash = Math.imul(hash ^ (char.codePointAt(0) ?? 0), FNV.prime) >>> 0;
  return hash;
}

function sequence(seed: number): () => number {
  let state = seed;
  return () => {
    state = (Math.imul(state, FNV.prime) + FNV.offset) >>> 0;
    return state / UINT_RANGE;
  };
}

export function stampLook(name: string): StampLook {
  const next = sequence(seedOf(name));
  const between = (min: number, max: number): number => round(min + next() * (max - min));
  const { turn, pressure, drift, seeds } = STAMP_LOOK;
  return {
    turn: between(-turn, turn),
    pressure: between(pressure.min, pressure.max),
    driftX: between(-drift, drift),
    driftY: between(-drift, drift),
    seed: Math.floor(next() * seeds),
  };
}

const HALF = 0.5;

export function stampViewBox(hasRim: boolean): string {
  const margin = hasRim ? STAMP_RIM.margin : 0;
  const size = STAMP_VIEWBOX + margin * 2;
  return `${-margin} ${-margin} ${size} ${size}`;
}

export function rimPath(): string {
  const center = STAMP_VIEWBOX * HALF;
  const { radius } = STAMP_RIM;
  return `M${center - radius} ${center}a${radius} ${radius} 0 1 1 ${radius * 2} 0a${radius} ${radius} 0 1 1 ${-radius * 2} 0`;
}

export function finaleSpot(name: string, order: number): CSSProperties {
  const { driftX, driftY } = stampLook(name);
  return { left: `${driftX}%`, top: `${driftY}%`, animationDelay: `${order * FINALE_STAGGER}ms` };
}
