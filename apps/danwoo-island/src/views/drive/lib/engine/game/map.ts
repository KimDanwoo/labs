import gsap from 'gsap';
import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { ISLAND_PLACES, type IslandPlace } from '@views/drive/lib/engine/game/islandPlaces';
import {
  FLIGHT,
  HIDDEN_CLASS,
  LANDSCAPE_YAWS,
  MAP_ACTION,
  NEAR_CLASS,
  NEAR_LABELS,
  type Pin,
  PIN_GAP,
  PIN_LIFT,
  PIN_SPACING,
  PORTRAIT_YAWS,
  REFRAME_DURATION,
  SCREEN_MARGIN,
  SELECTED_CLASS,
} from '@views/drive/lib/engine/game/mapConfig';
import { bindMapDrag, type MapDrag } from '@views/drive/lib/engine/game/mapDrag';
import { createPinElement, createPlaceButton, markStamped, stampStatus } from '@views/drive/lib/engine/game/mapPins';
import { type ScreenBox, spreadBoxes } from '@views/drive/lib/engine/game/mapSpread';
import {
  flyFocus,
  mapInsets,
  panWithin,
  placeAtSpot,
  type ScreenSpot,
  screenSpot,
} from '@views/drive/lib/engine/game/mapView';
import type { ModalItem } from '@views/drive/lib/engine/game/modals';
import { Player } from '@views/drive/lib/engine/game/player';
import { isRaceActive } from '@views/drive/lib/engine/game/raceState';
import { TICK_ORDER } from '@views/drive/lib/engine/game/tickOrder';
import { createElement } from '@views/drive/lib/engine/game/utilities/createElement';
import { lineIcon } from '@views/drive/lib/engine/game/utilities/lineIcon';
import { motionSeconds } from '@views/drive/lib/engine/game/utilities/reducedMotion';
import { requireElement } from '@views/drive/lib/engine/game/utilities/requireElement';
import type { OverviewFrame } from '@views/drive/lib/engine/game/view/overviewFrame';
import { ISLANDS } from '@views/drive/lib/engine/game/world/layout/islandLayout';
import { passportPage } from '@views/drive/lib/passport/passportText';
import { passportStore, TOAST_KIND } from '@views/drive/model/store/passportStore';

const HALF = 0.5;
const ISLAND_POINTS = ISLANDS.flatMap(({ outline }) => outline.map(([x, z]) => new THREE.Vector3(x, 0, z)));
const MIN_HALF = PIN_SPACING * HALF;

interface MapFrame extends OverviewFrame {
  readonly yaw: number;
}

type PinBox = ScreenBox & ScreenSpot;

function keepOnScreen(box: PinBox, width: number, height: number): void {
  box.x = Math.min(Math.max(box.x, box.left + SCREEN_MARGIN), width - box.right - SCREEN_MARGIN);
  box.y = Math.min(Math.max(box.y, box.height + SCREEN_MARGIN), height - SCREEN_MARGIN);
}

interface NearbyQuery {
  readonly pins: readonly Pin[];
  readonly boxes: readonly PinBox[];
  readonly selected: IslandPlace | null;
  readonly car: PinBox;
}

function nearbyPins({ pins, boxes, selected, car }: NearbyQuery): Set<Pin> {
  const origin = boxes[pins.findIndex(({ place }) => place === selected)] ?? car;
  const distances = boxes.map(({ x, y }) => Math.hypot(x - origin.x, y - origin.y));
  const near = pins
    .map((pin, index) => ({ pin, distance: distances[index] ?? Infinity }))
    .filter(({ pin, distance }) => pin.place !== selected && distance <= NEAR_LABELS.radius)
    .sort((a, b) => a.distance - b.distance)
    .slice(0, NEAR_LABELS.count);
  return new Set(near.map(({ pin }) => pin));
}

export class WorldMap {
  readonly #modal: ModalItem;
  readonly #pinsElement: HTMLElement;
  readonly #placesElement: HTMLElement;
  readonly #carElement: HTMLElement;
  readonly #card: Record<'root' | 'icon' | 'title' | 'text' | 'stamp' | 'go', HTMLElement>;
  readonly #projected = new THREE.Vector3();
  readonly #placements = new WeakMap<HTMLElement, string>();
  readonly #chips = new Map<IslandPlace, HTMLElement>();
  #pins: Pin[] = [];
  #selected: IslandPlace | null = null;
  #destination: IslandPlace | null = null;
  #bounds: MapFrame | null = null;
  readonly #drag: MapDrag;
  readonly #trigger: HTMLElement;
  #isTriggerBlocked = false;

  constructor() {
    const game = getGame();
    const modal = game.modals.items.get('map');
    if (!modal) throw new Error('Map modal is missing');
    this.#modal = modal;
    const root = modal.element;
    this.#pinsElement = requireElement(root, '.js-map-pins', HTMLElement);
    this.#placesElement = requireElement(root, '.js-map-places', HTMLElement);
    this.#carElement = requireElement(root, '.js-map-car', HTMLElement);
    this.#card = {
      root: requireElement(root, '.js-map-card', HTMLElement),
      icon: requireElement(root, '.js-map-card-icon', HTMLElement),
      title: requireElement(root, '.js-map-card-title', HTMLElement),
      text: requireElement(root, '.js-map-card-text', HTMLElement),
      stamp: requireElement(root, '.js-map-card-stamp', HTMLElement),
      go: requireElement(root, '.js-map-card-go', HTMLElement),
    };
    game.passport.events.on('change', () => this.#renderStamps());
    this.#card.go.addEventListener('click', () => {
      if (this.#selected) this.#travelTo(this.#selected);
    });
    this.#trigger = this.#bindTrigger();
    this.#bindInput();
    this.#drag = this.#bindDrag();
    passportStore.onOpenMap(() => this.open());
    passportStore.onPickPlace((name) => {
      const place = ISLAND_PLACES.find(({ respawnName }) => respawnName === name);
      if (!place) return;
      this.#select(place, { isPanning: true });
      requestAnimationFrame(() => this.#card.go.focus());
    });
    modal.events.on('open', () => this.#rise());
    modal.events.on('close', () => {
      this.#drag.cancel();
      this.#land();
    });
    game.ticker.events.on('tick', () => this.update(), TICK_ORDER.map);
    game.viewport.events.on('change', () => this.#reframe());
  }

  #ensurePins(): void {
    if (this.#pins.length > 0) return;
    const { respawns } = getGame();
    this.#pins = ISLAND_PLACES.map((place) => {
      const element = createPinElement(place, () => this.#select(place));
      element.addEventListener('dblclick', () => this.#travelTo(place));
      this.#pinsElement.append(element);
      const anchor = respawns.getArrival(place.respawnName).position.clone().setY(PIN_LIFT);
      return { place, element, anchor };
    });
    this.#placesElement.replaceChildren(...ISLAND_PLACES.map((place) => this.#placeItem(place)));
    this.#renderStamps();
  }

  #renderStamps(): void {
    const { passport } = getGame();
    for (const { place, element } of this.#pins) markStamped(element, place, passport.has(place.respawnName));
    for (const [place, chip] of this.#chips) markStamped(chip, place, passport.has(place.respawnName));
    const selected = this.#selected;
    if (selected) this.#card.stamp.textContent = stampStatus(selected, passport.has(selected.respawnName));
  }

  #placeItem(place: IslandPlace): HTMLElement {
    const button = createPlaceButton(place, () => this.#select(place, { isPanning: true }));
    button.addEventListener('dblclick', () => this.#travelTo(place));
    button.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      this.#travelTo(place);
    });
    this.#chips.set(place, button);
    return createElement('li', '', [button]);
  }

  #select(place: IslandPlace, { isPanning = false }: { isPanning?: boolean } = {}): void {
    this.#selected = place;
    this.#card.icon.replaceChildren(lineIcon(place.respawnName));
    this.#card.title.textContent = place.name;
    this.#card.text.textContent = place.description;
    this.#card.stamp.textContent = stampStatus(place, getGame().passport.has(place.respawnName));
    this.#showCard(true);
    for (const pin of this.#pins) pin.element.classList.toggle(SELECTED_CLASS, pin.place === place);
    for (const [chipPlace, chip] of this.#chips) chip.classList.toggle(SELECTED_CLASS, chipPlace === place);
    this.#chips.get(place)?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    if (!isPanning) return;
    const pin = this.#pins.find((item) => item.place === place);
    if (pin) flyFocus(pin.anchor, FLIGHT.rise);
  }

  #showCard(isShown: boolean): void {
    const { root, go } = this.#card;
    root.classList.toggle(HIDDEN_CLASS, !isShown);
    root.inert = !isShown;
    if (go instanceof HTMLButtonElement) go.disabled = !isShown;
  }

  #rise(): void {
    const { view } = getGame();
    this.#ensurePins();
    passportStore.publish({
      mapSession: passportStore.getSnapshot().mapSession + 1,
      page: passportPage(getGame().passport.latestPlace),
    });
    this.#destination = null;
    this.#showCard(false);
    const frame = this.#frame();
    this.#bounds = frame;
    view.enterOverview(frame.radius);
    view.focusPoint.isTracking = false;
    view.focusPoint.magnet.active = false;
    flyFocus(frame.center, FLIGHT.rise);
    gsap.to(view.overview, {
      amount: 1,
      yaw: frame.yaw,
      duration: motionSeconds(FLIGHT.rise),
      ease: FLIGHT.ease,
      overwrite: true,
    });
  }

  #land(): void {
    const destination = this.#destination;
    if (destination) this.#travel(destination);
    else this.#descend();
  }

  #descend(): void {
    const { view, player } = getGame();
    flyFocus(player.position, FLIGHT.land);
    gsap.to(view.overview, {
      amount: 0,
      yaw: 0,
      duration: motionSeconds(FLIGHT.land),
      ease: FLIGHT.ease,
      overwrite: true,
      onComplete: () => this.#followCar(),
    });
  }

  #travel(place: IslandPlace): void {
    const { view, player, respawns } = getGame();
    player.state = Player.STATE_LOCKED;
    player.respawn(place.respawnName, () => {
      const { position } = respawns.getArrival(place.respawnName);
      gsap.killTweensOf(view.overview);
      gsap.killTweensOf(view.focusPoint.position);
      view.overview.amount = 0;
      view.overview.yaw = 0;
      view.focusPoint.position.copy(position).setY(0);
      view.focusPoint.smoothedPosition.copy(view.focusPoint.position);
      this.#followCar();
    });
  }

  #followCar(): void {
    const { view } = getGame();
    view.leaveOverview();
    view.focusPoint.isTracking = true;
    view.focusPoint.magnet.active = true;
  }

  #frame(): MapFrame {
    const { view, viewport } = getGame();
    const insets = mapInsets(viewport.width, viewport.height);
    const isPortrait = viewport.height > viewport.width;
    const yaws: readonly number[] = isPortrait ? PORTRAIT_YAWS : LANDSCAPE_YAWS;
    return yaws
      .map((yaw) => ({ ...view.frameOverview(ISLAND_POINTS, insets, yaw), yaw }))
      .reduce((best, frame) => (frame.radius < best.radius ? frame : best));
  }

  #reframe(): void {
    if (!this.#modal.isOpen) return;
    if (this.#destination) return;
    const frame = this.#frame();
    this.#bounds = frame;
    flyFocus(frame.center, REFRAME_DURATION);
    gsap.to(getGame().view.overview, {
      radius: frame.radius,
      yaw: frame.yaw,
      duration: motionSeconds(REFRAME_DURATION),
      ease: FLIGHT.ease,
      overwrite: 'auto',
    });
  }

  #travelTo(place: IslandPlace): void {
    if (!isRaceActive()) this.#destination = place;
    getGame().modals.close();
  }

  open(): void {
    if (isRaceActive()) {
      passportStore.toast({ kind: TOAST_KIND.blocked });
      return;
    }
    const game = getGame();
    if (game.has('world')) game.world.areas?.projects?.close();
    game.modals.open('map');
  }

  #bindTrigger(): HTMLElement {
    const { domElement } = getGame();
    const trigger = requireElement(domElement, '.js-map-trigger', HTMLElement);
    trigger.addEventListener('click', () => this.open());
    trigger.addEventListener('keydown', (event) => {
      if (event.key !== 'Tab') event.preventDefault();
    });
    return trigger;
  }

  #syncTrigger(): void {
    const isBlocked = isRaceActive();
    if (isBlocked === this.#isTriggerBlocked) return;
    this.#isTriggerBlocked = isBlocked;
    this.#trigger.setAttribute('aria-disabled', String(isBlocked));
  }

  #bindInput(): void {
    const { inputs, modals } = getGame();
    inputs.addActions([MAP_ACTION]);
    inputs.events.on('map', (action) => {
      if (!action.active) return;
      if (this.#modal.isOpen) modals.close();
      else this.open();
    });
  }

  #bindDrag(): MapDrag {
    const { view, viewport } = getGame();
    return bindMapDrag(window, {
      isActive: () => this.#modal.isOpen && !this.#destination,
      camera: () => view.camera,
      viewport: () => viewport,
      focus: () => view.focusPoint.position,
      startPan: () => gsap.killTweensOf(view.focusPoint.position),
      panTo: (focus) => {
        if (this.#bounds) panWithin(this.#bounds, focus);
      },
    });
  }

  #pinBox(pin: Pin): PinBox {
    const spot = screenSpot(pin.anchor, this.#projected);
    const disc = pin.element.querySelector('.map-disc');
    const label = pin.element.querySelector('.map-pin-label');
    const radius = disc instanceof HTMLElement ? disc.offsetWidth * HALF : 0;
    const labelWidth = label instanceof HTMLElement ? label.offsetWidth : 0;
    return {
      ...spot,
      left: Math.max(radius, MIN_HALF),
      right: Math.max(radius + labelWidth + PIN_GAP, MIN_HALF),
      height: Math.max(radius * 2 + PIN_GAP, PIN_SPACING),
    };
  }

  #carBox(): PinBox {
    const spot = screenSpot(getGame().player.position, this.#projected);
    return { ...spot, y: spot.y + MIN_HALF, left: MIN_HALF, right: MIN_HALF, height: PIN_SPACING, isFixed: true };
  }

  update(): void {
    this.#syncTrigger();
    if (!this.#modal.isOpen) return;
    const { width, height } = getGame().viewport;
    const car = this.#carBox();
    const boxes = this.#pins.map((pin) => this.#pinBox(pin));
    const near = nearbyPins({ pins: this.#pins, boxes, selected: this.#selected, car });
    for (const pin of this.#pins) pin.element.classList.toggle(NEAR_CLASS, near.has(pin));
    spreadBoxes([car, ...boxes].filter(({ isVisible }) => isVisible));
    for (const [index, pin] of this.#pins.entries()) {
      const box = boxes[index];
      if (!box) continue;
      keepOnScreen(box, width, height);
      placeAtSpot(pin.element, box, this.#placements);
    }
    placeAtSpot(this.#carElement, { ...car, y: car.y - MIN_HALF }, this.#placements);
  }
}
