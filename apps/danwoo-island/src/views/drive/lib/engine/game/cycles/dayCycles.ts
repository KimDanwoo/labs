import * as THREE from 'three/webgpu';

import { type Keyframe } from '@views/drive/lib/engine/game/cycles/cycleKeyframes';
import { Cycles } from '@views/drive/lib/engine/game/cycles/cycles';
import { WORLD_CONFIG } from '@views/drive/lib/engine/worldConfig';

interface DayPreset {
  electricField: number;
  temperature: number;
  lightColor: THREE.Color;
  lightIntensity: number;
  shadowColor: THREE.Color;
  fogColorA: THREE.Color;
  fogColorB: THREE.Color;
  fogNearRatio: number;
  fogFarRatio: number;
  glintColor: THREE.Color;
  lampGlow: number;
  plankton: number;
  seaShade: number;
}

type DayInterval = 'night' | 'deepNight';

const DAY_SECONDS = 8 * 60;
const MORNING_PROGRESS = 0.02;

interface PresetColors {
  light: string;
  shadow: string;
  fogA: string;
  fogB: string;
  glint: string;
}

type PresetNumbers = Omit<DayPreset, 'lightColor' | 'shadowColor' | 'fogColorA' | 'fogColorB' | 'glintColor'>;

const preset = (colors: PresetColors, numbers: PresetNumbers): DayPreset => ({
  ...numbers,
  lightColor: new THREE.Color(colors.light),
  shadowColor: new THREE.Color(colors.shadow),
  fogColorA: new THREE.Color(colors.fogA),
  fogColorB: new THREE.Color(colors.fogB),
  glintColor: new THREE.Color(colors.glint),
});

const PRESETS = {
  day: preset(
    { light: '#fff5e6', shadow: '#8aaee8', fogA: '#82d5e5', fogB: '#c9eaf4', glint: '#000000' },
    {
      electricField: 0,
      temperature: 5,
      lightIntensity: 1.2,
      fogNearRatio: 0.315,
      fogFarRatio: 1.25,
      lampGlow: 0,
      plankton: 0,
      seaShade: 1,
    },
  ),
  dusk: preset(
    { light: '#ffbd85', shadow: '#4a4f8a', fogA: '#e98d6a', fogB: '#d9a6b4', glint: '#ff9d57' },
    {
      electricField: 0.25,
      temperature: 0,
      lightIntensity: 1,
      fogNearRatio: 0.38,
      fogFarRatio: 1.32,
      lampGlow: 0.55,
      plankton: 0,
      seaShade: 0.78,
    },
  ),
  night: preset(
    { light: '#5c8aff', shadow: '#273b7d', fogA: '#0a1a33', fogB: '#16304f', glint: '#bfe9ff' },
    {
      electricField: 1,
      temperature: -7.5,
      lightIntensity: 0.42,
      fogNearRatio: 0.08,
      fogFarRatio: 1.18,
      lampGlow: 1.3,
      plankton: 1,
      seaShade: 0.4,
    },
  ),
  dawn: preset(
    { light: '#ffe8d2', shadow: '#6f9fc2', fogA: '#f4c9c2', fogB: '#bfe1e6', glint: '#ffc4a3' },
    {
      electricField: 0.25,
      temperature: 0,
      lightIntensity: 1.1,
      fogNearRatio: 0.42,
      fogFarRatio: 1.3,
      lampGlow: 0.3,
      plankton: 0,
      seaShade: 0.86,
    },
  ),
} satisfies Record<string, DayPreset>;

const KEYFRAMES: Keyframe<DayPreset>[] = [
  { properties: PRESETS.day, stop: 0 },
  { properties: PRESETS.day, stop: 0.48 },
  { properties: PRESETS.dusk, stop: 0.56 },
  { properties: PRESETS.night, stop: 0.64 },
  { properties: PRESETS.night, stop: 0.82 },
  { properties: PRESETS.dawn, stop: 0.92 },
];

export class DayCycles extends Cycles<DayPreset, DayInterval> {
  constructor() {
    super({
      durationSeconds: DAY_SECONDS,
      forcedProgress: WORLD_CONFIG.dayCycleProgress,
      startProgress: MORNING_PROGRESS,
      keyframes: KEYFRAMES,
      intervals: [
        { name: 'night', start: 0.56, end: 0.88 },
        { name: 'deepNight', start: 0.64, end: 0.82 },
      ],
    });
  }
}
