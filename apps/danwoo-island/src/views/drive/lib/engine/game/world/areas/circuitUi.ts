import * as THREE from 'three/webgpu';

import { bindConfirmPress } from '@views/drive/lib/engine/game/utilities/confirmPress';
import { writeDigits } from '@views/drive/lib/engine/game/utilities/digitBoxes';
import { requireElement } from '@views/drive/lib/engine/game/utilities/requireElement';
import { formatRaceDelta, formatRaceTime } from '@views/drive/lib/engine/game/utilities/time';
import { Area } from '@views/drive/lib/engine/game/world/areas/area';
import type { RaceResult } from '@views/drive/lib/engine/game/world/areas/circuitRun';
import {
  frameCourseSigns,
  paintCourseSign,
  paintObstacleResetSign,
} from '@views/drive/lib/engine/game/world/areas/circuitSigns';

const END_COPY = { finished: '완주했어요', newBest: '새 기록이에요!', first: '첫 기록' } as const;
const RESET_SIGN_REACH = 3.8;
const NO_RECORD = '아직 기록이 없어요';
const CLEAR_RECORD = '기록 지우기';

export interface MenuHandlers {
  isRacing: () => boolean;
  onRestart: () => void;
  onAbort: () => void;
  onClearBest: () => void;
}

export function bindMenu(area: Area, { isRacing, onRestart, onAbort, onClearBest }: MenuHandlers): HTMLElement {
  const { menu } = area.game;
  const item = menu.items.get('circuit');
  if (!item) throw new Error('Circuit menu is missing');
  const element = item.contentElement;
  requireElement(element, '.js-button-restart', HTMLElement).addEventListener('click', () => {
    onRestart();
    menu.close();
  });
  requireElement(element, '.js-button-end', HTMLElement).addEventListener('click', () => {
    if (isRacing()) onAbort();
    menu.close();
  });
  requireElement(element, '.js-button-controls', HTMLElement).addEventListener('click', () => menu.open('controls'));
  const clearButton = requireElement(element, '.js-circuit-clear', HTMLElement);
  bindConfirmPress(clearButton, CLEAR_RECORD, onClearBest);
  return requireElement(element, '.js-racing-buttons', HTMLElement);
}

export function createCourseSign(
  area: Area,
  checkpointCount: number,
  onReset: () => void,
): (best: number | null) => void {
  const reset = area.requireReference('leaderboardReset');
  const board = area.requireReference('leaderboard');
  const paintBest = paintCourseSign(board, area.objects.items, checkpointCount);
  const menuBest = requireElement(document, '.js-circuit-best', HTMLElement);
  const clearButton = requireElement(document, '.js-circuit-clear', HTMLElement);
  const showBest = (best: number | null): void => {
    const label = best === null ? null : formatRaceTime(best);
    paintBest(label);
    if (label === null) menuBest.textContent = NO_RECORD;
    else writeDigits(menuBest, label);
    clearButton.hidden = best === null;
  };
  paintObstacleResetSign(reset);
  frameCourseSigns(board, reset);
  const { interactiveButtons } = area.game.inputs;
  area.game.interactivePoints.create({
    position: reset.position.clone().add(new THREE.Vector3(0, 1, 0)),
    text: '장애물 다시 놓기',
    reach: RESET_SIGN_REACH,
    align: 'right',
    state: 'concealed',
    onInteract: () => onReset(),
    onReveal: () => interactiveButtons.addItems(['interact']),
    onConceal: () => interactiveButtons.removeItems(['interact']),
    onHide: () => interactiveButtons.removeItems(['interact']),
  });
  return showBest;
}

export function bindEndModal(area: Area, onRestart: () => void): (result: RaceResult) => void {
  const { modals } = area.game;
  const modal = modals.items.get('circuit-end');
  if (!modal) throw new Error('Circuit end modal is missing');
  requireElement(modal.element, '.js-button-restart', HTMLElement).addEventListener('click', () => {
    onRestart();
    modals.close();
  });
  const find = (selector: string): HTMLElement => requireElement(modal.element, selector, HTMLElement);
  const [title, time, best, diff] = [find('.js-title'), find('.js-time'), find('.js-best'), find('.js-diff')];
  return ({ time: seconds, previousBest, isNewBest }) => {
    const hasBeatenBest = isNewBest && previousBest !== null;
    modal.element.classList.toggle('is-new-best', isNewBest);
    title.textContent = isNewBest ? END_COPY.newBest : END_COPY.finished;
    writeDigits(time, formatRaceTime(seconds));
    writeDigits(best, formatRaceTime(isNewBest ? seconds : (previousBest ?? seconds)));
    if (previousBest === null) diff.textContent = END_COPY.first;
    else writeDigits(diff, `${formatRaceDelta(seconds, previousBest)}초`);
    const isGood = previousBest === null || hasBeatenBest;
    diff.dataset.state = isGood ? 'ahead' : 'behind';
  };
}

export function sharpenBrandTexture(area: Area): void {
  const map: unknown = Reflect.get(area.game.materials.get('circuitBrand'), 'map');
  if (!(map instanceof THREE.Texture)) return;
  map.minFilter = THREE.LinearFilter;
  map.magFilter = THREE.LinearFilter;
}
