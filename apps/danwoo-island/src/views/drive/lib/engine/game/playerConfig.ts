import type { AudioItem } from '@views/drive/lib/engine/game/audioItem';
import { getGame } from '@views/drive/lib/engine/game/gameContext';

export const WHEEL_COUNT = 4;
export const UNSTUCK_DELAY = 3;
export const DIE_RESPAWN_DELAY = 2;
export const NIPPLE_TRACKING_DELAY_FRAMES = 5;
export const NIPPLE_ACCELERATION_POWER = 3;
export const SPEED_LINES_SPEED = 15;
export const LANDING_SOUND_WHEELS = 1;
export const WHEELS_ON_FLOOR_ELEVATION = 1.08;
const DRIVE_CATEGORIES = ['wandering', 'racing', 'cinematic'];
const RACE_CATEGORIES = ['wandering', 'racing'];
export const FLY_CATEGORY = 'wandering';
export const CLIMB_ACTION = 'climb';
export const ACTIONS = [
  {
    name: 'forward',
    categories: DRIVE_CATEGORIES,
    keys: ['Keyboard.ArrowUp', 'Keyboard.KeyW', 'Gamepad.up', 'Gamepad.r2'],
  },
  { name: 'right', categories: DRIVE_CATEGORIES, keys: ['Keyboard.ArrowRight', 'Keyboard.KeyD', 'Gamepad.right'] },
  {
    name: 'backward',
    categories: DRIVE_CATEGORIES,
    keys: ['Keyboard.ArrowDown', 'Keyboard.KeyS', 'Gamepad.down', 'Gamepad.l2'],
  },
  { name: 'left', categories: DRIVE_CATEGORIES, keys: ['Keyboard.ArrowLeft', 'Keyboard.KeyA', 'Gamepad.left'] },
  { name: 'boost', categories: RACE_CATEGORIES, keys: ['Keyboard.ShiftLeft', 'Keyboard.ShiftRight', 'Gamepad.circle'] },
  { name: 'brake', categories: RACE_CATEGORIES, keys: ['Keyboard.KeyB', 'Keyboard.ControlLeft', 'Gamepad.square'] },
  { name: 'respawn', categories: ['wandering'], keys: ['Keyboard.KeyR', 'Gamepad.select'] },
  {
    name: 'interact',
    categories: DRIVE_CATEGORIES,
    keys: ['Keyboard.Enter', 'Keyboard.KeyE', 'Keyboard.KeyF', 'Gamepad.cross'],
  },
  { name: CLIMB_ACTION, categories: [FLY_CATEGORY], keys: ['Keyboard.Space', 'Gamepad.triangle'] },
  { name: 'fly', categories: [FLY_CATEGORY], keys: ['Keyboard.KeyG', 'Gamepad.r3'] },
];
export interface PlayerSounds {
  suspensions: AudioItem;
  spring1: AudioItem;
  spring2: AudioItem;
}
export function easeToward(item: AudioItem, volume: number, easing: { rising: number; falling: number }): void {
  const delta = volume - item.volume;
  item.volume += delta * getGame().ticker.deltaScaled * (delta > 0 ? easing.rising : easing.falling);
}
export function easeRate(item: AudioItem, rate: number): void {
  item.rate += (rate - item.rate) * getGame().ticker.deltaScaled * 5;
}
export function numberOrZero(value: unknown): number {
  return typeof value === 'number' ? value : 0;
}
