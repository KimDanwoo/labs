import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { afterAnimations } from '@views/drive/lib/engine/game/panelState';
import { isDriveStarted, isRaceActive } from '@views/drive/lib/engine/game/raceState';
import { TICK_ORDER } from '@views/drive/lib/engine/game/tickOrder';
import { requireElement } from '@views/drive/lib/engine/game/utilities/requireElement';

interface NotificationOptions {
  type?: string;
  duration?: number;
  isUrgent?: boolean;
  key?: string;
}

interface Notice {
  content: HTMLElement;
  type: string;
  duration: number;
}

interface VisibleNotice {
  notice: Notice;
  element: HTMLElement;
  timeBar: HTMLElement;
}

type NotificationState = 'visible' | 'hiding' | 'hidden';

const DEFAULT_DURATION = 3;
const NOTHING = (): void => undefined;

function isRaceOn(): boolean {
  return isDriveStarted() && isRaceActive();
}

export class Notifications {
  readonly #items: HTMLElement;
  readonly #pending: Notice[] = [];
  #current: VisibleNotice | null = null;
  #state: NotificationState = 'hidden';
  #timeTotal = 0;
  #timeLeft = 0;
  #isHeld = false;
  #lastKey: string | null = null;

  constructor(selector = '.js-notifications') {
    const game = getGame();
    const element = requireElement(game.domElement, selector, HTMLElement);
    this.#items = requireElement(element, '.js-items', HTMLElement);
    game.ticker.events.on('tick', () => this.update(), TICK_ORDER.notifications);
  }

  show(
    content: HTMLElement,
    { type = '', duration = DEFAULT_DURATION, isUrgent, key }: NotificationOptions = {},
  ): () => void {
    const isRepeat = key !== undefined && key === this.#lastKey;
    if (isRepeat) return NOTHING;
    this.#lastKey = key ?? this.#lastKey;
    const notice = { content, type, duration };
    const canDisplay = !this.#current && !isRaceOn();
    if (canDisplay) this.#display(notice);
    else if (isUrgent) this.#interrupt(notice);
    else this.#pending.push(notice);
    return () => this.#dismiss(notice);
  }

  #interrupt(notice: Notice): void {
    const interrupted = this.#current?.notice;
    const shouldReturn = interrupted !== undefined && !Number.isFinite(interrupted.duration);
    if (shouldReturn) this.#pending.unshift(interrupted);
    this.#pending.unshift(notice);
    this.hide();
  }

  #dismiss(notice: Notice): void {
    const index = this.#pending.indexOf(notice);
    if (index !== -1) this.#pending.splice(index, 1);
    else if (this.#current?.element.contains(notice.content)) this.hide();
  }

  #display(notice: Notice): void {
    const { content, type, duration } = notice;
    this.#state = 'visible';
    const element = document.createElement('div');
    element.classList.add('notification');
    if (type) element.classList.add(`is-${type}`);
    const timeBar = document.createElement('div');
    timeBar.classList.add('time-bar');
    timeBar.hidden = !Number.isFinite(duration);
    element.append(content, timeBar);

    element.addEventListener(
      'click',
      (event) => {
        event.preventDefault();
        this.hide();
      },
      { once: true },
    );
    element.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'touch') this.#isHeld = true;
    });
    element.addEventListener('pointerleave', () => {
      this.#isHeld = false;
    });

    this.#timeTotal = duration;
    this.#timeLeft = duration;
    this.#items.append(element);
    this.#current = { notice, element, timeBar };
  }

  #remove(element: HTMLElement): void {
    this.#items.removeChild(element);
    this.#current = null;
    this.#state = 'hidden';
    this.#displayNext();
  }

  #displayNext(): void {
    if (isRaceOn()) return;
    const next = this.#pending.shift();
    if (next) this.#display(next);
  }

  hide(): void {
    if (this.#state !== 'visible') return;
    if (!this.#current) return;
    this.#state = 'hiding';
    const { element } = this.#current;
    element.classList.add('is-leaving');
    afterAnimations(element, () => this.#remove(element));
  }

  update(): void {
    if (isRaceOn()) this.hide();
    if (this.#state === 'hidden') this.#displayNext();
    if (this.#state !== 'visible') return;
    if (this.#isHeld) return;
    if (!this.#current) return;
    if (!Number.isFinite(this.#timeTotal)) return;
    this.#timeLeft = Math.max(0, this.#timeLeft - getGame().ticker.delta);
    this.#current.timeBar.style.transform = `scaleX(${this.#timeLeft / this.#timeTotal})`;
    if (this.#timeLeft === 0) this.hide();
  }
}
