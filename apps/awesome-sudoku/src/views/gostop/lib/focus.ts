import { KEYBOARD_CLICK_DETAIL } from '@views/gostop/config/game';

export function focusNeighborCard(button: HTMLButtonElement): void {
  if (document.activeElement !== button) return;
  const item = button.closest('li');
  const neighbor = item?.nextElementSibling ?? item?.previousElementSibling;
  neighbor?.querySelector<HTMLButtonElement>('button')?.focus();
}

const DIALOG_SELECTOR = '[role="dialog"], dialog';

export function focusHandCard(inside: HTMLElement | null, id: number): void {
  inside?.closest('section')?.querySelector<HTMLButtonElement>(`li[data-card="${id}"] button`)?.focus();
}

export function focusHandStart(list: HTMLUListElement | null): void {
  const active = document.activeElement;
  const hasFocusInside = list?.contains(active) ?? false;
  if (hasFocusInside) return;
  const isInDialog = Boolean(active?.closest(DIALOG_SELECTOR));
  if (isInDialog) return;
  list?.querySelector('button')?.focus();
}

export const isKeyboardClick = (event: Pick<MouseEvent, 'detail'>): boolean => event.detail === KEYBOARD_CLICK_DETAIL;

export function shouldFocusHand(isPending: boolean, isSettled: boolean, handSize: number): boolean {
  if (!isPending) return false;
  if (!isSettled) return false;
  return handSize > 0;
}

const CHOICE_PICK_SELECTOR = '[data-choice-pick]';
const CHOICE_MOVE_KEYS: ReadonlySet<string> = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']);

export function moveChoiceFocus(
  event: Pick<KeyboardEvent, 'key' | 'preventDefault'> & { currentTarget: HTMLElement },
): void {
  if (!CHOICE_MOVE_KEYS.has(event.key)) return;
  const picks = event.currentTarget.closest('ul')?.querySelectorAll<HTMLButtonElement>(CHOICE_PICK_SELECTOR) ?? [];
  const other = Array.from(picks).find((pick) => pick !== event.currentTarget);
  if (!other) return;
  event.preventDefault();
  other.focus();
}

const HAND_MOVE_OFFSET: Record<string, number> = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 };

export function moveHandFocus(
  event: Pick<KeyboardEvent, 'key' | 'preventDefault'> & { currentTarget: HTMLElement },
): void {
  const offset = HAND_MOVE_OFFSET[event.key];
  if (offset === undefined) return;
  const buttons = Array.from(event.currentTarget.closest('ul')?.querySelectorAll<HTMLButtonElement>('button') ?? []);
  const current = buttons.findIndex((button) => button === event.currentTarget);
  const target = buttons[current + offset];
  const canMove = current >= 0 && target !== undefined;
  if (!canMove) return;
  event.preventDefault();
  target.focus();
}

export const isControlTarget = (target: EventTarget | null): boolean =>
  target instanceof Element && target.closest('button') !== null;
