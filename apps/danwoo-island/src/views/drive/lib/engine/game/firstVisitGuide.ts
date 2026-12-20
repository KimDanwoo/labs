import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import {
  HINT_DURATION,
  HINT_TYPE,
  hintNotice,
  hintParts,
  NUDGE_DURATION,
  nudgeParts,
} from '@views/drive/lib/engine/game/guideHints';
import { GuideMarker, warmGuideMarker } from '@views/drive/lib/engine/game/guideMarker';
import {
  GUIDE_STEP,
  GUIDE_STEPS,
  GUIDE_STORAGE_KEY,
  type GuidePlace,
  type GuideStep,
  hasStrayedFrom,
  isSatisfied,
  nextHint,
  parseGuide,
  pickGuideTarget,
  satisfiedHints,
  serializeGuide,
  shouldReplace,
} from '@views/drive/lib/engine/game/guideRules';
import { STAMP_PLACES } from '@views/drive/lib/engine/game/islandPlaces';
import { isDriveStarted, isRaceActive } from '@views/drive/lib/engine/game/raceState';
import { distanceBetween } from '@views/drive/lib/engine/game/respawnAim';
import { ScreenArrow } from '@views/drive/lib/engine/game/screenArrow';
import { TICK_ORDER } from '@views/drive/lib/engine/game/tickOrder';
import { createElement } from '@views/drive/lib/engine/game/utilities/createElement';
import { readStored, writeStored } from '@views/drive/lib/engine/game/utilities/storage';

const FREE_DRIVE_FILTER = 'wandering';
const XBOX = 'xbox';
const RESET_PLACE = 'bonfire';
const ARROW_CLASS = 'way-arrow surface';

interface PointedPlace extends GuidePlace {
  readonly label: string;
}

interface Pointer {
  readonly place: PointedPlace;
  readonly position: THREE.Vector3;
  readonly marker: GuideMarker;
  readonly startDistance: number;
}

interface ActiveHint {
  readonly step: GuideStep;
  readonly until: number;
  readonly dismiss: () => void;
  readonly pointer: Pointer | null;
}

function guidePlaces(): PointedPlace[] {
  const { respawns } = getGame();
  return STAMP_PLACES.flatMap(({ respawnName, name, pointText, isCore }) => {
    const target = respawns.getTarget(respawnName);
    const isCandidate = target?.label !== undefined && respawnName !== RESET_PLACE;
    return isCandidate ? [{ x: target.x, z: target.z, label: pointText ?? name, name: respawnName, isCore }] : [];
  });
}

function pointAt(place: PointedPlace): Pointer {
  const { player } = getGame();
  return {
    place,
    position: new THREE.Vector3(place.x, 0, place.z),
    marker: new GuideMarker(place),
    startDistance: distanceBetween(place, player.position),
  };
}

function pickPlace(): PointedPlace | null {
  const { player, passport } = getGame();
  return pickGuideTarget(player.position, guidePlaces(), passport.stamped);
}

export class FirstVisitGuide {
  readonly #seen = parseGuide(readStored(GUIDE_STORAGE_KEY));
  readonly #signals = { traveled: 0, interactions: 0, hasOpenedMap: false, stamps: 0, seconds: 0, hasStrayed: false };
  readonly #arrow: ScreenArrow;
  #active: ActiveHint | null = null;
  #origin: THREE.Vector3 | null = null;
  #nudgeUntil = 0;
  #shouldRetarget = false;
  readonly #update = (): void => this.#tick();

  constructor() {
    const { modals, ticker, domElement, passport, physicalVehicle } = getGame();
    const arrow = createElement('div', ARROW_CLASS);
    arrow.setAttribute('aria-hidden', 'true');
    domElement.append(arrow);
    this.#arrow = new ScreenArrow(arrow);
    if (this.#isFinished) return;
    warmGuideMarker();
    modals.items.get('map')?.events.on('open', () => {
      this.#signals.hasOpenedMap = true;
    });
    const retarget = (): void => {
      this.#shouldRetarget = true;
    };
    passport.events.on('change', retarget);
    physicalVehicle.events.on('teleport', retarget);
    ticker.events.on('tick', this.#update, TICK_ORDER.guide);
  }

  get #isFinished(): boolean {
    return GUIDE_STEPS.every((step) => this.#seen.has(step));
  }

  nudgeCloser(target: string): void {
    const { hints, ticker } = getGame();
    if (ticker.elapsed < this.#nudgeUntil) return;
    this.#nudgeUntil = ticker.elapsed + NUDGE_DURATION;
    hints.show(hintNotice(nudgeParts(target)), { type: HINT_TYPE, duration: NUDGE_DURATION, isUrgent: true });
  }

  #readSignals(isDriving: boolean): void {
    const { player, interactivePoints, passport, ticker } = getGame();
    const signals = this.#signals;
    const pointer = this.#active?.pointer;
    signals.traveled = this.#origin?.distanceTo(player.position) ?? 0;
    signals.interactions = interactivePoints.interactionCount;
    signals.stamps = passport.progress.count;
    if (isDriving) signals.seconds += ticker.delta;
    if (pointer)
      signals.hasStrayed ||= hasStrayedFrom(pointer.startDistance, pointer.position.distanceTo(player.position));
  }

  #tick(): void {
    if (!isDriveStarted()) return;
    const game = getGame();
    this.#origin ??= game.player.position.clone();
    if (isRaceActive()) {
      this.#clear();
      return;
    }
    const isDriving = game.inputs.filters.has(FREE_DRIVE_FILTER);
    this.#readSignals(isDriving);
    this.#settle();
    for (const step of satisfiedHints(this.#seen, this.#signals)) this.#markSeen(step);
    if (isDriving) this.#advance(nextHint(this.#seen, this.#signals));
    const isOver = this.#isFinished && !this.#active;
    if (isOver) game.ticker.events.off('tick', this.#update);
  }

  #advance(next: GuideStep | null): void {
    const isReplaced = this.#active !== null && shouldReplace(this.#active.step, next, this.#signals);
    if (isReplaced) this.#finish();
    const canShow = next !== null && this.#active === null;
    if (canShow) this.#show(next);
  }

  #settle(): void {
    if (this.#shouldRetarget) this.#retarget();
    const active = this.#active;
    if (!active) return;
    const { elapsed } = getGame().ticker;
    active.pointer?.marker.update(elapsed);
    this.#arrow.pointTo(active.pointer?.position ?? null);
    const isOver = isSatisfied(active.step, this.#signals) || elapsed > active.until;
    if (isOver) this.#finish();
  }

  #retarget(): void {
    this.#shouldRetarget = false;
    const active = this.#active;
    if (active?.step !== GUIDE_STEP.interact) return;
    const isSameTarget = pickPlace()?.name === active.pointer?.place.name;
    if (isSameTarget) return;
    this.#clear();
    this.#show(active.step);
  }

  #show(step: GuideStep): void {
    const { inputs, hints, ticker } = getGame();
    const place = step === GUIDE_STEP.interact ? pickPlace() : null;
    const pointer = place ? pointAt(place) : null;
    const isMissingTarget = step === GUIDE_STEP.interact && !pointer;
    if (isMissingTarget) {
      this.#markSeen(step);
      return;
    }
    const isXbox = inputs.gamepad.type === XBOX;
    const parts = hintParts(step, {
      mode: inputs.mode,
      confirmKey: isXbox ? 'A' : '×',
      accelerateKey: isXbox ? 'RT' : 'R2',
      target: pointer?.place.label ?? '',
    });
    const duration = HINT_DURATION[step];
    this.#active = {
      step,
      until: ticker.elapsed + duration,
      dismiss: hints.show(hintNotice(parts), { type: HINT_TYPE, duration }),
      pointer,
    };
  }

  #finish(): void {
    const step = this.#active?.step;
    this.#clear();
    if (step) this.#markSeen(step);
  }

  #clear(): void {
    this.#active?.dismiss();
    this.#active?.pointer?.marker.dispose();
    this.#arrow.hide();
    this.#active = null;
  }

  #markSeen(step: GuideStep): void {
    if (this.#seen.has(step)) return;
    this.#seen.add(step);
    writeStored(GUIDE_STORAGE_KEY, serializeGuide(this.#seen));
  }
}
