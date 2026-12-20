import gsap from 'gsap';
import * as THREE from 'three/webgpu';

import type { AudioItem } from '@views/drive/lib/engine/game/audioItem';
import { Events } from '@views/drive/lib/engine/game/events';
import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { STAMP_PLACES } from '@views/drive/lib/engine/game/islandPlaces';
import {
  holdBackAround,
  latestStamp,
  mergeStamps,
  MILESTONE,
  type Milestone,
  parseStamps,
  PASSPORT_STORAGE_KEY,
  type PassportProgress,
  passportProgress,
  placesOfPoint,
  serializeStamps,
  STAMP_INTERVAL,
  stampableHere,
  stampMilestone,
  type Stamps,
  type StampSpot,
  stillHeld,
} from '@views/drive/lib/engine/game/passportRules';
import { passportSummary } from '@views/drive/lib/engine/game/passportSummary';
import { isDriveStarted, isRaceActive } from '@views/drive/lib/engine/game/raceState';
import type { PointIdentity, Spot } from '@views/drive/lib/engine/game/respawnAim';
import { TICK_ORDER } from '@views/drive/lib/engine/game/tickOrder';
import { prefersReducedMotion } from '@views/drive/lib/engine/game/utilities/reducedMotion';
import { readStored, removeStored, writeStored } from '@views/drive/lib/engine/game/utilities/storage';
import { EMPTY_PASSPORT, passportStore, TOAST_KIND } from '@views/drive/model/store/passportStore';

const CONFETTI = {
  [MILESTONE.coreComplete]: { bursts: 2, radius: 3.2, elevation: 3.4 },
  [MILESTONE.complete]: { bursts: 3, radius: 4.2, elevation: 4.4 },
} as const;
const BURST = { interval: 0.45, lift: 1, spread: 1.8 } as const;
const STAMP_SOUND = { path: 'sounds/mecanism/click.mp3', volume: 0.5 } as const;
const PLACE_NAMES = STAMP_PLACES.map(({ respawnName }) => respawnName);

function storedStamps(): Stamps {
  return parseStamps(readStored(PASSPORT_STORAGE_KEY), PLACE_NAMES);
}

function isScreenCovered(): boolean {
  const { overlay, view } = getGame();
  return overlay.isBusy || view.overview.amount > 0;
}

function popConfetti(milestone: Exclude<Milestone, typeof MILESTONE.stamp>): void {
  const { bursts, radius, elevation } = CONFETTI[milestone];
  for (let index = 0; index < bursts; index += 1) {
    gsap.delayedCall(index * BURST.interval, () => {
      const { world, player } = getGame();
      const side = (index % 2 === 0 ? 1 : -1) * Math.min(index, 1) * BURST.spread;
      const position = new THREE.Vector3(side, BURST.lift, 0).add(player.position);
      world.confetti?.pop(position, radius, elevation);
    });
  }
}

export class Passport {
  readonly events = new Events<{ change: [] }>();
  #stamps = storedStamps();
  #stamped: ReadonlySet<string> = new Set(Object.keys(this.#stamps));
  #progress = passportProgress(STAMP_PLACES, this.#stamps);
  #isIssued = readStored(PASSPORT_STORAGE_KEY) !== null;
  #heldBack = new Set<string>();
  #spots: StampSpot[] | null = null;
  #sound: AudioItem | null = null;
  #isWatchingTeleports = false;
  #timer = 0;

  constructor() {
    getGame().ticker.events.on('tick', () => this.#tick(), TICK_ORDER.passport);
    window.addEventListener('storage', (event) => {
      const isCleared = event.key === null;
      if (isCleared) this.#adopt(null);
      else if (event.key === PASSPORT_STORAGE_KEY) this.#adopt(event.newValue);
    });
    passportStore.publish({ ...EMPTY_PASSPORT, summary: passportSummary() });
    this.#changed();
  }

  get stamped(): ReadonlySet<string> {
    return this.#stamped;
  }

  get stamps(): Stamps {
    return this.#stamps;
  }

  get progress(): PassportProgress {
    return this.#progress;
  }

  get latestPlace(): string | null {
    return latestStamp(this.#stamps);
  }

  has(respawnName: string): boolean {
    return this.#stamped.has(respawnName);
  }

  stamp(respawnName: string): boolean {
    const isKnown = PLACE_NAMES.includes(respawnName);
    const canStamp = isKnown && !this.has(respawnName) && !isRaceActive();
    if (!canStamp) return false;
    const before = this.progress;
    this.#save({ ...this.#stamps, [respawnName]: Date.now() });
    this.#celebrate(respawnName, stampMilestone(before, this.progress));
    return true;
  }

  stampPoint(point: PointIdentity): void {
    for (const name of placesOfPoint(STAMP_PLACES, point)) this.stamp(name);
  }

  reset(): void {
    this.#holdBackHere();
    this.#stamps = {};
    removeStored(PASSPORT_STORAGE_KEY);
    this.#changed();
    passportStore.toast({ kind: TOAST_KIND.reset });
  }

  #save(stamps: Stamps): void {
    this.#stamps = mergeStamps(stamps, storedStamps());
    writeStored(PASSPORT_STORAGE_KEY, serializeStamps(this.#stamps));
    this.#isIssued = true;
    this.#changed();
  }

  #adopt(raw: string | null): void {
    const isErased = raw === null;
    if (isErased) this.#holdBackHere();
    this.#stamps = isErased ? {} : mergeStamps(this.#stamps, parseStamps(raw, PLACE_NAMES));
    this.#changed();
  }

  #holdBackHere(): void {
    if (isDriveStarted()) this.#holdBackAt(getGame().player.position);
  }

  #holdBackAt(position: Spot): void {
    this.#heldBack = holdBackAround(this.#stampSpots(), this.#heldBack, position);
  }

  #watchTeleports(): void {
    if (this.#isWatchingTeleports) return;
    this.#isWatchingTeleports = true;
    getGame().physicalVehicle.events.on('teleport', (position) => this.#holdBackAt(position));
  }

  #changed(): void {
    this.#stamped = new Set(Object.keys(this.#stamps));
    this.#progress = passportProgress(STAMP_PLACES, this.#stamps);
    passportStore.publish({ stamps: this.#stamps, progress: this.#progress });
    this.events.trigger('change');
  }

  #celebrate(place: string, milestone: Milestone): void {
    this.#sound?.play();
    passportStore.toast({ kind: TOAST_KIND.stamp, place, milestone });
    const isQuiet = milestone === MILESTONE.stamp || prefersReducedMotion();
    if (!isQuiet) popConfetti(milestone);
  }

  #issue(): void {
    if (this.#isIssued) return;
    this.#save(this.#stamps);
    passportStore.toast({ kind: TOAST_KIND.issued });
  }

  #stampSpots(): StampSpot[] {
    const { respawns } = getGame();
    this.#spots ??= PLACE_NAMES.flatMap((name) => {
      const target = respawns.getTarget(name);
      return target ? [{ name, ...target }] : [];
    });
    return this.#spots;
  }

  #tick(): void {
    if (!isDriveStarted()) return;
    const game = getGame();
    this.#sound ??= game.audio.register({ ...STAMP_SOUND, autoplay: false, loop: false });
    this.#watchTeleports();
    this.#issue();
    this.#timer -= game.ticker.delta;
    if (this.#timer > 0) return;
    this.#timer = STAMP_INTERVAL;
    if (isScreenCovered()) return;
    const spots = this.#stampSpots();
    const { position } = game.player;
    this.#heldBack = stillHeld(spots, this.#heldBack, position);
    for (const name of stampableHere(spots, this.#heldBack, position)) this.stamp(name);
  }
}
