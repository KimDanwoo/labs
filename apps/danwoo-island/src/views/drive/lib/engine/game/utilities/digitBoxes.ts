import { createElement } from '@views/drive/lib/engine/game/utilities/createElement';

const DIGIT = /\d/;
const GLYPHS = [...'0123456789'];
const SHOWN = '1';
const HIDDEN = '0';

export function writeDigits(element: HTMLElement, text: string): void {
  if (element.childElementCount !== text.length) {
    element.replaceChildren(...[...text].map(() => createElement('span')));
  }
  for (const [index, character] of [...text].entries()) {
    const box = element.children[index];
    if (box?.textContent === character) continue;
    if (!box) continue;
    box.textContent = character;
    box.className = DIGIT.test(character) ? 'digit' : '';
  }
}

const shownGlyph = new WeakMap<Element, HTMLElement>();

function glyphBox(character: string): HTMLElement {
  const element = createElement('span');
  element.dataset.glyph = character;
  return element;
}

function glyph(character: string): HTMLElement {
  const element = glyphBox(character);
  element.ariaHidden = 'true';
  element.style.position = 'absolute';
  element.style.isolation = 'isolate';
  element.style.opacity = HIDDEN;
  return element;
}

function tickingCell(character: string): HTMLElement {
  if (!DIGIT.test(character)) return glyphBox(character);
  const spacer = glyphBox(GLYPHS[0] ?? character);
  spacer.style.visibility = 'hidden';
  return createElement('span', 'digit', [spacer, ...GLYPHS.map(glyph)]);
}

const cellPattern = (text: string): string => text.replace(/\d/g, GLYPHS[0] ?? '');

function showGlyph(cell: Element, character: string): void {
  const next = cell.children[GLYPHS.indexOf(character) + 1];
  const previous = shownGlyph.get(cell);
  const isUnchanged = !(next instanceof HTMLElement) || previous === next;
  if (isUnchanged) return;
  if (previous) previous.style.opacity = HIDDEN;
  next.style.opacity = SHOWN;
  shownGlyph.set(cell, next);
}

export function writeTickingDigits(element: HTMLElement, text: string): void {
  const isNewLayout = element.dataset.cells !== cellPattern(text);
  if (isNewLayout) {
    element.dataset.cells = cellPattern(text);
    element.replaceChildren(...[...text].map(tickingCell));
  }
  for (const [index, character] of [...text].entries()) {
    const cell = element.children[index];
    const isDigitCell = cell !== undefined && DIGIT.test(character);
    if (isDigitCell) showGlyph(cell, character);
  }
}
