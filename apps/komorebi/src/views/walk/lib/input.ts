export const MOVE_KEYS = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'];

export function gameKey(event: { code: string; key: string }) {
  const physical: Record<string, string> = {
    KeyW: 'w',
    KeyA: 'a',
    KeyS: 's',
    KeyD: 'd',
    KeyE: 'e',
    KeyM: 'm',
    ArrowUp: 'arrowup',
    ArrowDown: 'arrowdown',
    ArrowLeft: 'arrowleft',
    ArrowRight: 'arrowright',
    Space: ' ',
    ShiftLeft: 'shift',
    ShiftRight: 'shift',
  };
  return physical[event.code] ?? event.key.toLowerCase();
}

export function padDirection(x: number, y: number): string[] {
  if (Math.hypot(x, y) < 0.2) return [];
  const keys = [];
  const threshold = Math.sin(Math.PI / 8);
  const length = Math.hypot(x, y);
  if (Math.abs(x) / length > threshold) keys.push(x > 0 ? 'd' : 'a');
  if (Math.abs(y) / length > threshold) keys.push(y > 0 ? 's' : 'w');
  return keys;
}

export function keyboardDirection(keys: ReadonlySet<string>) {
  const held = (...names: string[]) => Number(names.some((name) => keys.has(name)));
  return {
    dx: held('d', 'arrowright') - held('a', 'arrowleft'),
    dz: held('s', 'arrowdown') - held('w', 'arrowup'),
  };
}

const CONTROL_TAGS = new Set(['BUTTON', 'INPUT', 'TEXTAREA', 'SELECT', 'A']);

export function isControlTarget(target: { tagName: string; isContentEditable: boolean }): boolean {
  return CONTROL_TAGS.has(target.tagName) || target.isContentEditable;
}

export function hasShortcutModifier(event: { metaKey: boolean; ctrlKey: boolean; altKey: boolean }): boolean {
  return event.metaKey || event.ctrlKey || event.altKey;
}
