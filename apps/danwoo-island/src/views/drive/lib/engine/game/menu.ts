import { Events } from '@views/drive/lib/engine/game/events';
import { getGame } from '@views/drive/lib/engine/game/gameContext';
import {
  afterAnimations,
  isShown,
  onNextFrame,
  PANEL_STATE,
  type PanelState,
} from '@views/drive/lib/engine/game/panelState';
import { isRacing } from '@views/drive/lib/engine/game/raceState';
import { Tabs } from '@views/drive/lib/engine/game/tabs';
import { focusInside, rememberFocus } from '@views/drive/lib/engine/game/utilities/focusReturn';
import { requireElement } from '@views/drive/lib/engine/game/utilities/requireElement';

type PanelEvents = { open: []; close: []; opened: []; closed: [] };

export interface MenuItem {
  readonly name: string;
  readonly navigationElement: HTMLElement;
  readonly contentElement: HTMLElement;
  readonly mainFocus: HTMLElement | null;
  readonly events: Events<PanelEvents>;
  readonly tabs: Tabs | null;
  isOpen: boolean;
  prevName: string;
  nextName: string;
}

const GAMEPAD_ACTIONS = [
  { name: 'next', categories: ['menu'], keys: ['Gamepad.r1'] },
  { name: 'prev', categories: ['menu'], keys: ['Gamepad.l1'] },
];

function createItem(navigationElement: HTMLElement, contents: readonly HTMLElement[]): MenuItem {
  const name = navigationElement.dataset.name ?? '';
  const contentElement = contents.find((element) => element.classList.contains(`${name}-content`));
  if (!contentElement) throw new Error(`Missing menu content: ${name}`);
  const tabsElement = contentElement.querySelector<HTMLElement>('.js-tabs');
  return {
    name,
    navigationElement,
    contentElement,
    mainFocus: contentElement.querySelector<HTMLElement>('.js-main-focus'),
    events: new Events<PanelEvents>(),
    tabs: tabsElement ? new Tabs(tabsElement) : null,
    isOpen: false,
    prevName: name,
    nextName: name,
  };
}

export class Menu {
  readonly events = new Events<PanelEvents>();
  readonly items = new Map<string, MenuItem>();
  state: PanelState = PANEL_STATE.closed;
  readonly #element = requireElement(document, '.js-menu', HTMLElement);
  readonly #default: MenuItem;
  #current: MenuItem | null = null;
  #transition = 0;
  #returnFocus: (() => void) | null = null;

  constructor() {
    this.#bindTrigger();
    this.#bindClose();
    this.#default = this.#createItems();
    this.#bindGamepad();
  }

  #createItems(): MenuItem {
    const navigation = requireElement(this.#element, '.js-navigation', HTMLElement);
    const contents = [
      ...requireElement(this.#element, '.js-contents', HTMLElement).querySelectorAll<HTMLElement>('.js-content'),
    ];
    for (const navigationElement of navigation.querySelectorAll<HTMLElement>('.js-navigation-item')) {
      const item = createItem(navigationElement, contents);
      navigationElement.addEventListener('click', (event) => {
        event.preventDefault();
        this.open(item.name);
      });
      this.items.set(item.name, item);
    }

    const names = [...this.items.keys()];
    for (const [index, name] of names.entries()) {
      const item = this.items.get(name);
      if (!item) continue;
      item.prevName = names.at(index - 1) ?? name;
      item.nextName = names[(index + 1) % names.length] ?? name;
    }
    const first = this.items.get(names[0] ?? '');
    if (!first) throw new Error('Menu has no items');
    return first;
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
    this.state = PANEL_STATE.open;
    this.events.trigger('opened');
    this.#current?.events.trigger('opened');
  }

  #finishClosing(): void {
    this.state = PANEL_STATE.closed;
    this.events.trigger('closed');
    this.#current?.events.trigger('closed');
    this.#element.classList.remove('is-displayed');
    this.#returnFocus?.();
    this.#returnFocus = null;
  }

  #bindTrigger(): void {
    const trigger = requireElement(document, '.js-menu-trigger', HTMLElement);
    trigger.addEventListener('click', (event) => {
      event.preventDefault();
      this.open(isRacing() ? 'circuit' : null);
    });
    trigger.addEventListener('keydown', (event) => {
      if (event.key !== 'Tab') event.preventDefault();
    });
  }

  #bindClose(): void {
    for (const element of this.#element.querySelectorAll('.js-close')) {
      element.addEventListener('click', () => this.close());
    }
    this.#element.addEventListener('click', (event) => {
      if (event.target === this.#element) this.close();
    });
  }

  #bindGamepad(): void {
    const { inputs } = getGame();
    inputs.addActions(GAMEPAD_ACTIONS);
    inputs.events.on('next', (action) => {
      if (!action.active) return;
      if (this.#current) this.open(this.#current.nextName);
    });
    inputs.events.on('prev', (action) => {
      if (!action.active) return;
      if (this.#current) this.open(this.#current.prevName);
    });
  }

  open(name: string | null = null): void {
    if (getGame().has('world')) this.#open(name);
  }

  #open(name: string | null): void {
    const game = getGame();
    const item = this.items.get(name ?? this.#current?.name ?? this.#default.name);
    if (!item) return;
    const isAlreadyShowing = isShown(this.state) && item === this.#current;
    if (isAlreadyShowing) return;

    game.audio.groups.get('click')?.play(true);
    this.#switchItem(item);
    if (!isShown(this.state)) this.#show();
    this.#announceOpen(item);
  }

  #show(): void {
    this.#returnFocus ??= rememberFocus(this.#element);
    this.state = PANEL_STATE.opening;
    this.#element.classList.add('is-displayed');
    this.#transition += 1;
    const transition = this.#transition;
    onNextFrame(() => {
      if (transition !== this.#transition) return;
      this.#element.classList.add('is-visible');
      this.#settle(PANEL_STATE.opening, () => this.#finishOpening());
    });
  }

  #announceOpen(item: MenuItem): void {
    const panel = this.#element.querySelector<HTMLElement>('[role="dialog"]') ?? this.#element;
    requestAnimationFrame(() => focusInside(panel, item.mainFocus ?? item.navigationElement));
    this.events.trigger('open');
    item.events.trigger('open');
  }

  #switchItem(item: MenuItem): void {
    if (this.#current) {
      this.#current.navigationElement.classList.remove('is-active');
      this.#current.contentElement.classList.remove('is-visible');
      this.#current.isOpen = false;
    }
    item.navigationElement.classList.add('is-active');
    item.contentElement.classList.add('is-visible');
    item.isOpen = true;
    this.#current = item;
  }

  close(): void {
    if (!isShown(this.state)) return;
    if (!this.#current) return;
    getGame().audio.groups.get('click')?.play(false);
    this.#element.classList.remove('is-visible');
    this.state = PANEL_STATE.closing;
    this.#settle(PANEL_STATE.closing, () => this.#finishClosing());
    this.events.trigger('close');
    this.#current.isOpen = false;
    this.#current.events.trigger('close');
  }
}
