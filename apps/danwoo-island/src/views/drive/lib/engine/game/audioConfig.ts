import { type SoundHandler, isVectorLike } from '@views/drive/lib/engine/game/audioItem';
import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { createElement } from '@views/drive/lib/engine/game/utilities/createElement';
import { lineIcon } from '@views/drive/lib/engine/game/utilities/lineIcon';
import { remapClamp } from '@views/drive/lib/engine/game/utilities/maths';
import { ISLAND_SCATTER } from '@views/drive/lib/engine/game/world/layout/islandScatter';
import * as THREE from 'three/webgpu';

export const IS_IOS =
  /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const RATE_RANGE = { min: 0.5, max: 4 } as const;
export const CAMERA_DEPTH_SCALE = 0.1;
export const MAX_PARALLEL_LOADS = 4;
const IDLE_TIMEOUT_MS = 2000;
export function scheduleIdle(task: () => void): void {
  if ('requestIdleCallback' in window) window.requestIdleCallback(task, { timeout: IDLE_TIMEOUT_MS });
  else setTimeout(task, 0);
}
export const SONG_VOLUME = 0.2;
export const SONG_NOTICE_DURATION = 5;
export const MUTE_NOTICE_DURATION = 2;
export const SONGS = [{ path: 'sounds/musics/baram.mp3', name: '바람 · danwoo0' }] as const;
const AMBIENT_DISTANCE = 30;
export const FIRE_FADE_DISTANCE = 13;
export const HIT_FADE_DISTANCE = 20;
export const CRICKETS_VOLUME = 0.65;
export const MUTE_KEY = {
  name: 'mute',
  categories: ['intro', 'modal', 'menu', 'racing', 'cinematic', 'wandering'],
  keys: ['Keyboard.l', 'Keyboard.KeyL'],
};
export const BIRD_TWEETS = [
  'sounds/birdTweets/24074 small bird tweet calling-full-1.mp3',
  'sounds/birdTweets/24074 small bird tweet calling-full-2.mp3',
  'sounds/birdTweets/20711 finch bird isolated tweet-full.mp3',
  'sounds/birdTweets/30673 Yellowhammer bird tweet 3-full.mp3',
  'sounds/birdTweets/31062 Ortolan bird tweet-full.mp3',
  'sounds/birdTweets/31451 Ortolan bunting bird isolated tweet-full.mp3',
];
export const HIT_SOUNDS = {
  hitDefault: [
    ['sounds/hits/defaults/Stone_Hit_Crash_106-2.mp3', 0.35],
    ['sounds/hits/defaults/Stone_Hit_Crash_071-1.mp3', 0.35],
    ['sounds/hits/defaults/Stone_Hit_Crash_106-1.mp3', 0.35],
    ['sounds/hits/defaults/Impact Soft 01.mp3', 0.8],
    ['sounds/hits/defaults/Impact Soft 02.mp3', 0.8],
    ['sounds/hits/defaults/Impact Soft 03.mp3', 0.8],
    ['sounds/hits/defaults/Impact Soft 04.mp3', 0.8],
  ],
  hitBrick: [
    ['sounds/hits/bricks/24445 brick light hitting-full-2.mp3', 0.6],
    ['sounds/hits/bricks/41559 Stone brick fall hit 01-full-1.mp3', 0.6],
    ['sounds/hits/bricks/41563 Stone brick fall hit 05-full-1.mp3', 0.6],
    ['sounds/hits/bricks/BrickSetDown_BW.5803-1.mp3', 0.6],
  ],
  hitMetal: [
    ['sounds/hits/metal/EQUIPTact_Fire Gear_SDFIRE0411.mp3', 0.6],
    ['sounds/hits/metal/Metal Clip Hit.mp3', 0.6],
    ['sounds/hits/metal/Metalic 3.mp3', 0.6],
  ],
} as const satisfies Record<string, readonly (readonly [string, number])[]>;
export const HIT_GROUPS = [
  'hitDefault',
  'hitBrick',
  'hitMetal',
] as const satisfies readonly (keyof typeof HIT_SOUNDS)[];
function randomOffset(distance: number): number {
  return Math.random() < 0.5 ? distance : -distance;
}
export function randomNearbyPosition(distance = AMBIENT_DISTANCE): THREE.Vector3 {
  const { position } = getGame().view.focusPoint;
  return new THREE.Vector3(position.x + randomOffset(distance), position.y, position.z + randomOffset(distance));
}
export function closestTo(
  positions: readonly THREE.Vector3[],
  target: THREE.Vector3,
): { position: THREE.Vector3; distance: number } | null {
  let closest: { position: THREE.Vector3; distance: number } | null = null;
  for (const position of positions) {
    const distance = position.distanceTo(target);
    const isCloser = !closest || distance < closest.distance;
    if (isCloser) closest = { position, distance };
  }
  return closest;
}

export function nowPlayingNotice(songName: string): HTMLElement {
  return createElement('div', 'notice', [
    createElement('div', 'notice-text', [
      createElement('span', 'label', ['재생 중']),
      createElement('strong', 'notice-title subhead', [songName]),
    ]),
    lineIcon('note'),
  ]);
}
export function muteNotice(isMuted: boolean): HTMLElement {
  return createElement('div', 'notice', [
    createElement('div', 'notice-text', [
      createElement('span', 'label', ['소리 · L']),
      createElement('strong', 'notice-title subhead', [isMuted ? '소리를 껐어요' : '소리를 켰어요']),
    ]),
    lineIcon(isMuted ? 'soundOff' : 'soundOn'),
  ]);
}
export function hitHandler(baseVolume: number, volumeOf: (force: number) => number): SoundHandler {
  return (item, force, position) => {
    if (typeof force !== 'number') return;
    if (!isVectorLike(position)) return;
    item.firstPosition().copy(position);
    item.volume = baseVolume * volumeOf(force);
    item.rate = 0.9 + Math.random() * 0.2;
  };
}
export const HIT_VOLUME: Record<keyof typeof HIT_SOUNDS, (force: number) => number> = {
  hitDefault: (force) => remapClamp(force, [0, 200], [0, 1]),
  hitBrick: (force) => remapClamp(force, [5, 20], [0, 1]) ** 2,
  hitMetal: (force) => remapClamp(force, [5, 20], [0, 1]) ** 2,
};

export type MusicOwner = 'island' | 'jukebox';

export const SOUND_SCAN_INTERVAL = 0.5;
export const EARSHOT_MARGIN = 15;
export const EAGER_SOUNDS = [
  'sounds/vehicle/',
  'sounds/hits/',
  'sounds/paper/',
  'sounds/mecanism/',
  'sounds/swoosh/',
  'sounds/jukebox/',
];
export const IDLE_SOUNDS = ['sounds/birdTweets/', 'sounds/owl/', 'sounds/rooster/', 'sounds/wolf/'];
const WAVES_REACH = 40;
const WAVES_PRELOAD_REACH = 55;
const CRATE_EARSHOT = 35;

export function isEagerSound(path: string): boolean {
  return EAGER_SOUNDS.some((prefix) => path.startsWith(prefix));
}

export function isIdleSound(path: string): boolean {
  return IDLE_SOUNDS.some((prefix) => path.startsWith(prefix));
}

interface Spot {
  readonly x: number;
  readonly z: number;
}

function distanceToTerrainEdge({ x, z }: Spot): number {
  const halfSize = getGame().terrain.size / 2;
  return Math.min(halfSize - Math.abs(x), halfSize - Math.abs(z));
}

export function wavesVolume(): number {
  return remapClamp(distanceToTerrainEdge(getGame().player.position), [0, WAVES_REACH], [1, 0.1]) ** 2 * 0.7;
}

function distanceBetween(spot: Spot, x: number, z: number): number {
  return Math.hypot(spot.x - x, spot.z - z);
}

const near =
  (place: string, radius: number) =>
  (listener: Spot): boolean => {
    const { position } = getGame().respawns.getArrival(place);
    return distanceBetween(listener, position.x, position.z) < radius;
  };

function canThunder(): boolean {
  const { clouds, electricField, humidity } = getGame().weather;
  return clouds.value > 0 && electricField.value > 0 && humidity.value > 0;
}

export interface SoundRule {
  paths: readonly string[];
  when: (listener: Spot) => boolean;
}

export const LAZY_SOUND_RULES: readonly SoundRule[] = [
  { paths: ['sounds/rain/'], when: () => getGame().weather.rain.value > 0.03 },
  { paths: ['sounds/wind/'], when: () => getGame().weather.wind.value > 0.2 },
  { paths: ['sounds/waves/'], when: (listener) => distanceToTerrainEdge(listener) < WAVES_PRELOAD_REACH },
  { paths: ['sounds/crickets/'], when: () => getGame().dayCycles.isInInterval('night') },
  { paths: ['sounds/thunder/'], when: canThunder },
  { paths: ['sounds/circuit/'], when: near('circuit', 60) },
  { paths: ['sounds/achievements/'], when: near('beachGoal', 45) },
  {
    paths: ['sounds/explosions/', 'sounds/clicks/'],
    when: (listener) => ISLAND_SCATTER.crates.some(([x, z]) => distanceBetween(listener, x, z) < CRATE_EARSHOT),
  },
];

export function matchesRule(rule: SoundRule, path: string): boolean {
  return rule.paths.some((prefix) => path.startsWith(prefix));
}
