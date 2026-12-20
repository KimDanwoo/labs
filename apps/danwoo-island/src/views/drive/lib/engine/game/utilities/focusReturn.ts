const FOCUSABLE = 'button:not([disabled]), [href], select, input, [tabindex]:not([tabindex="-1"])';
const FOCUS_WAIT_FRAMES = 60;

function focusWhenVisible(element: HTMLElement, framesLeft = FOCUS_WAIT_FRAMES): void {
  if (getComputedStyle(element).visibility === 'visible') {
    element.focus({ preventScroll: true });
    return;
  }
  if (framesLeft > 0) requestAnimationFrame(() => focusWhenVisible(element, framesLeft - 1));
}

export function focusInside(container: HTMLElement, preferred: HTMLElement | null = null): void {
  if (container.contains(document.activeElement)) return;
  const target = preferred ?? container.querySelector<HTMLElement>(FOCUSABLE);
  if (target) focusWhenVisible(target);
}

function isFocusElsewhere(container: HTMLElement): boolean {
  const active = document.activeElement;
  const isResting = active === null || active === document.body;
  return !isResting && !container.contains(active);
}

export function rememberFocus(container: HTMLElement, fallback: HTMLElement | null = null): () => void {
  const previous = document.activeElement;
  const isReturnable = previous instanceof HTMLElement && previous !== document.body;
  const target = isReturnable ? previous : fallback;
  return () => {
    if (isFocusElsewhere(container)) return;
    if (target?.isConnected) focusWhenVisible(target);
  };
}
