const BACKGROUND = '.js-menu-trigger, .js-map-trigger, .js-touch-buttons';

export function setBackgroundInert(isInert: boolean): void {
  for (const element of document.querySelectorAll<HTMLElement>(BACKGROUND)) element.inert = isInert;
}
