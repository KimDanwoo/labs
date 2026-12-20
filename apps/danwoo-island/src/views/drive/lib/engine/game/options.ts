import { PASSPORT_PAINT, QUALITY_CHOICE } from '@views/drive/config/menu';
import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { QUALITY, type QualityLevel } from '@views/drive/lib/engine/game/quality';
import { bindConfirmPress } from '@views/drive/lib/engine/game/utilities/confirmPress';
import { requireElement } from '@views/drive/lib/engine/game/utilities/requireElement';
import { readStored, writeStored } from '@views/drive/lib/engine/game/utilities/storage';

const PAINTS = ['coral', 'black', 'orange', 'white', 'red', 'flames', 'abyssal', PASSPORT_PAINT.value] as const;
type PaintName = (typeof PAINTS)[number];
const DEFAULT_PAINT: PaintName = 'coral';
const PAINT_STORAGE_KEY = 'danwoo-island-paint';
const PASSPORT_RESET = '도장 지우기';
const QUALITY_LABEL = { [QUALITY.high]: '높음', [QUALITY.low]: '낮음' } as const;
const CHOSEN_LEVEL: Readonly<Record<string, QualityLevel>> = {
  [QUALITY_CHOICE.high]: QUALITY.high,
  [QUALITY_CHOICE.low]: QUALITY.low,
};

function isPaintName(value: unknown): value is PaintName {
  return PAINTS.some((paint) => paint === value);
}

function storedPaint(): PaintName {
  const stored = readStored(PAINT_STORAGE_KEY);
  if (!isPaintName(stored)) return DEFAULT_PAINT;
  const isLocked = stored === PASSPORT_PAINT.value && !getGame().passport.progress.isComplete;
  return isLocked ? DEFAULT_PAINT : stored;
}

export class Options {
  paintName: PaintName = storedPaint();
  readonly #element: HTMLElement;

  constructor() {
    const { menu } = getGame();
    const content: unknown = menu.items?.get('options')?.contentElement;
    if (!(content instanceof HTMLElement)) throw new Error('Options menu content is missing');
    this.#element = content;
    this.#bindSound();
    this.#bindQuality();
    this.#bindButton('.js-respawn', () => getGame().player.respawn());
    this.#bindButton('.js-reset', () => getGame().reset());
    this.#bindPaint();
    this.#bindPassportReset();
  }

  #find(selector: string): HTMLElement {
    return requireElement(this.#element, selector, HTMLElement);
  }

  #bindSound(): void {
    const { audio } = getGame();
    const toggle = this.#find('.js-audio-toggle');
    const renderPressed = (): void => toggle.setAttribute('aria-pressed', String(audio.mute.active));
    renderPressed();
    toggle.addEventListener('click', () => audio.mute.toggle());
    audio.events.on('muteChange', renderPressed);
  }

  #bindQuality(): void {
    const { quality } = getGame();
    const select = requireElement(this.#element, '.js-quality-select', HTMLSelectElement);
    const automatic = requireElement(select, `option[value="${QUALITY_CHOICE.auto}"]`, HTMLOptionElement);
    const renderLabel = (): void => {
      automatic.textContent = `자동 · ${QUALITY_LABEL[quality.level]}`;
    };
    renderLabel();
    select.addEventListener('change', () => {
      const level = CHOSEN_LEVEL[select.value];
      if (level === undefined) quality.useAutomatic();
      else quality.changeLevel(level);
      renderLabel();
    });
    quality.events.on('change', renderLabel);
  }

  #bindButton(selector: string, action: () => void): void {
    this.#find(selector).addEventListener('click', () => {
      action();
      getGame().menu.close();
    });
  }

  #bindPaint(): void {
    const select = requireElement(this.#element, '.js-paint-select', HTMLSelectElement);
    select.value = this.paintName;
    select.addEventListener('change', () => {
      if (isPaintName(select.value)) this.#applyPaint(select.value);
    });
    const { passport } = getGame();
    const exclusive = requireElement(select, `option[value="${PASSPORT_PAINT.value}"]`, HTMLOptionElement);
    const syncLock = (): void => {
      const isUnlocked = passport.progress.isComplete;
      exclusive.disabled = !isUnlocked;
      exclusive.textContent = isUnlocked ? PASSPORT_PAINT.label : PASSPORT_PAINT.lockedLabel;
      if (isUnlocked) return;
      if (this.paintName !== PASSPORT_PAINT.value) return;
      select.value = DEFAULT_PAINT;
      this.#applyPaint(DEFAULT_PAINT);
    };
    syncLock();
    passport.events.on('change', syncLock);
  }

  #applyPaint(name: PaintName): void {
    this.paintName = name;
    writeStored(PAINT_STORAGE_KEY, name);
    getGame().world.visualVehicle?.changePaint(name);
  }

  #bindPassportReset(): void {
    const button = this.#find('.js-passport-reset');
    bindConfirmPress(button, PASSPORT_RESET, () => {
      getGame().passport.reset();
      getGame().menu.close();
    });
  }
}
