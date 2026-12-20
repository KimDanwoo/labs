import { Events } from '@views/drive/lib/engine/game/events';
import { getGame } from '@views/drive/lib/engine/game/gameContext';
import {
  afterAnimations,
  isShown,
  onNextFrame,
  PANEL_STATE,
  type PanelState,
} from '@views/drive/lib/engine/game/panelState';
import { focusInside, rememberFocus } from '@views/drive/lib/engine/game/utilities/focusReturn';
import { requireElement } from '@views/drive/lib/engine/game/utilities/requireElement';

type PanelEvents = { open: []; close: []; opened: []; closed: [] };

export interface ModalItem {
  readonly name: string;
  readonly element: HTMLElement;
  readonly mainFocus: HTMLElement | null;
  readonly events: Events<PanelEvents>;
  isOpen: boolean;
}

export class Modals {
  readonly events = new Events<PanelEvents>();
  readonly items = new Map<string, ModalItem>();
  state: PanelState = PANEL_STATE.closed;
  readonly #element = requireElement(document, '.js-modals', HTMLElement);
  #current: ModalItem | null = null;
  #pending: string | null = null;
  #transition = 0;
  #returnFocus: (() => void) | null = null;

  constructor() {
    this.#bindClose();
    for (const element of this.#element.querySelectorAll<HTMLElement>('.js-modal')) {
      const name = element.dataset.name ?? '';
      this.items.set(name, {
        name,
        element,
        mainFocus: element.querySelector<HTMLElement>('.js-main-focus'),
        events: new Events<PanelEvents>(),
        isOpen: false,
      });
    }
  }

  #settle(state: PanelState, finish: () => void): void {
    this.#transition += 1;
    const transition = this.#transition;
    afterAnimations(this.#element, () => {
      const isCurrent = transition === this.#transition && this.state === state;
      if (isCurrent) finish();
    });
  }

  #finishOpening(): void {
    const current = this.#current;
    if (!current) return;
    this.state = PANEL_STATE.open;
    this.events.trigger('opened');
    current.events.trigger('opened');
  }

  #finishClosing(): void {
    const current = this.#current;
    if (!current) return;
    this.state = PANEL_STATE.closed;
    this.events.trigger('closed');
    current.events.trigger('closed');
    current.element.classList.remove('is-displayed');
    this.#current = null;
    const pending = this.#pending;
    this.#pending = null;
    if (pending) {
      this.open(pending);
      return;
    }
    this.#element.classList.remove('is-displayed');
    this.#returnFocus?.();
    this.#returnFocus = null;
  }

  #bindClose(): void {
    for (const element of this.#element.querySelectorAll('.js-close')) {
      element.addEventListener('click', () => {
        this.#pending = null;
        this.close();
      });
    }
    this.#element.addEventListener('click', (event) => {
      if (event.target === this.#element) this.close();
    });
  }

  open(name: string): void {
    const item = this.items.get(name);
    if (!item) return;
    if (isShown(this.state)) {
      if (item === this.#current) return;
      this.#pending = name;
      this.close();
      return;
    }
    if (this.state === PANEL_STATE.closing) {
      this.#pending = name;
      return;
    }
    this.#show(item);
  }

  #show(item: ModalItem): void {
    const game = getGame();
    this.#returnFocus ??= rememberFocus(this.#element);
    game.audio.groups.get('click')?.play(true);
    this.#element.classList.add('is-displayed');
    item.element.classList.add('is-displayed');
    this.state = PANEL_STATE.opening;
    this.#current = item;
    item.isOpen = true;
    this.#transition += 1;
    const transition = this.#transition;
    onNextFrame(() => {
      if (transition !== this.#transition) return;
      this.#element.classList.add('is-visible');
      focusInside(item.element, item.mainFocus);
      this.#settle(PANEL_STATE.opening, () => this.#finishOpening());
    });

    this.events.trigger('open');
    item.events.trigger('open');
  }

  close(): void {
    if (!isShown(this.state)) return;
    if (!this.#current) return;
    getGame().audio.groups.get('click')?.play(false);
    this.#element.classList.remove('is-visible');
    this.state = PANEL_STATE.closing;
    this.#current.isOpen = false;
    this.#settle(PANEL_STATE.closing, () => this.#finishClosing());
    this.events.trigger('close');
    this.#current.events.trigger('close');
  }
}
