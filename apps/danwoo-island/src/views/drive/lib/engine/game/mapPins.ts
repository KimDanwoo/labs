import { type IslandPlace, START_PLACE } from '@views/drive/lib/engine/game/islandPlaces';
import { createElement } from '@views/drive/lib/engine/game/utilities/createElement';
import { lineIcon } from '@views/drive/lib/engine/game/utilities/lineIcon';

const STAMPED_CLASS = 'is-stamped';
const CORE_CLASS = 'is-core';
const PLAIN_CLASS = 'is-plain';
const CORE_TAG = '핵심';
const STAMP_STATUS = { stamped: '도장 찍음', empty: '도장 없음', none: '도장 없는 곳' } as const;

function placeDisc({ respawnName }: IslandPlace): HTMLElement {
  return createElement('span', 'map-disc', [lineIcon(respawnName)]);
}

function markKind(element: HTMLElement, place: IslandPlace): void {
  element.classList.toggle(CORE_CLASS, place.isCore ?? false);
  element.classList.toggle(PLAIN_CLASS, place.respawnName === START_PLACE);
}

export function stampStatus(place: IslandPlace, isStamped: boolean): string {
  if (place.respawnName === START_PLACE) return STAMP_STATUS.none;
  const status = isStamped ? STAMP_STATUS.stamped : STAMP_STATUS.empty;
  return place.isCore ? `${CORE_TAG} · ${status}` : status;
}

export function markStamped(element: HTMLElement, place: IslandPlace, isStamped: boolean): void {
  element.classList.toggle(STAMPED_CLASS, isStamped);
  element.setAttribute('aria-label', `${place.name}, ${stampStatus(place, isStamped)}`);
}

export function createPinElement(place: IslandPlace, onSelect: () => void): HTMLElement {
  const element = createElement('button', 'map-pin', [
    placeDisc(place),
    createElement('span', 'map-pin-label chip', [place.name]),
  ]);
  element.type = 'button';
  element.tabIndex = -1;
  markKind(element, place);
  element.addEventListener('focus', onSelect);
  element.addEventListener('click', onSelect);
  return element;
}

export function createPlaceButton(place: IslandPlace, onSelect: () => void): HTMLElement {
  const button = createElement('button', 'map-place', [placeDisc(place), place.name]);
  button.type = 'button';
  markKind(button, place);
  button.addEventListener('click', onSelect);
  button.addEventListener('focus', onSelect);
  return button;
}
