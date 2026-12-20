import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { INPUT_MODE, type InputMode } from '@views/drive/lib/engine/game/inputs/inputTypes';
import { isShown, PANEL_STATE, type PanelState, shownPanelFilter } from '@views/drive/lib/engine/game/panelState';
import { isRaceActive, isRacing } from '@views/drive/lib/engine/game/raceState';
import { setBackgroundInert } from '@views/drive/lib/engine/game/utilities/backgroundInert';

const ACTION_CATEGORIES = ['modal', 'menu', 'racing', 'cinematic', 'wandering'];
const ACTIONS = [
  { name: 'close', categories: ACTION_CATEGORIES, keys: ['Keyboard.Escape', 'Gamepad.cross'] },
  { name: 'pause', categories: ACTION_CATEGORIES, keys: ['Gamepad.start'] },
];

function isClosable(state: PanelState, mode: InputMode): boolean {
  const isOpeningByPointerOrKey = mode !== INPUT_MODE.gamepad && state === PANEL_STATE.opening;
  return state === PANEL_STATE.open || isOpeningByPointerOrKey;
}

function restingFilter(): string {
  const game = getGame();
  const isIntro = !game.has('world') || game.world.intro !== null;
  if (isIntro) return 'intro';
  if (game.world.areas?.projects?.isShown) return 'cinematic';
  return isRaceActive() ? 'racing' : 'wandering';
}

function syncPanelInputs(): void {
  const { inputs, menu, modals } = getGame();
  const panelFilter = shownPanelFilter(menu.state, modals.state);
  inputs.filters.clear();
  inputs.filters.add(panelFilter ?? restingFilter());
  setBackgroundInert(panelFilter !== null);
}

function closeOpenArea(): boolean {
  const { world, inputs } = getGame();
  const { projects } = world.areas ?? {};
  if (!projects?.isShown) return false;
  if (isClosable(projects.state, inputs.mode)) projects.close();
  return true;
}

export class ClosingManager {
  constructor() {
    const { inputs, menu, modals } = getGame();
    inputs.addActions(ACTIONS);

    inputs.events.on('close', (action) => {
      if (action.active) this.#close(action.activeKeys.has('Keyboard.Escape'));
    });
    inputs.events.on('pause', (action) => {
      if (!action.active) return;
      if (isShown(menu.state)) menu.close();
      else menu.open('home');
    });
    modals.events.on('open', () => {
      if (isShown(menu.state)) menu.close();
      syncPanelInputs();
    });
    menu.events.on('open', () => {
      if (isShown(modals.state)) modals.close();
      syncPanelInputs();
    });
    modals.events.on('close', syncPanelInputs);
    menu.events.on('close', syncPanelInputs);
  }

  #close(isEscape: boolean): void {
    const { inputs, menu, modals } = getGame();
    if (isClosable(modals.state, inputs.mode)) modals.close();
    else if (isClosable(menu.state, inputs.mode)) menu.close();
    else if (isRacing()) menu.open('circuit');
    else if (closeOpenArea()) return;
    else if (isEscape) menu.open();
  }
}
