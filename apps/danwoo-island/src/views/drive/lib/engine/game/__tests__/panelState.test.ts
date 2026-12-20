import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  isShown,
  PANEL_FILTER,
  PANEL_STATE,
  type PanelState,
  shownPanelFilter,
} from '@views/drive/lib/engine/game/panelState';

const { open, opening, closed, closing } = PANEL_STATE;

type Panel = 'menu' | 'modal';
type Step = readonly [Panel, PanelState];

function runSteps(steps: readonly Step[]): (string | null)[] {
  const panels: Record<Panel, PanelState> = { menu: closed, modal: closed };
  return steps.map(([panel, state]) => {
    const otherPanel: Panel = panel === 'menu' ? 'modal' : 'menu';
    const shouldCloseOther = state === opening && isShown(panels[otherPanel]);
    if (shouldCloseOther) panels[otherPanel] = closing;
    panels[panel] = state;
    return shownPanelFilter(panels.menu, panels.modal);
  });
}

describe('shownPanelFilter', () => {
  it('is null when neither panel is shown, including while one fades out', () => {
    assert.equal(shownPanelFilter(closed, closed), null);
    assert.equal(shownPanelFilter(closing, closed), null);
    assert.equal(shownPanelFilter(closed, closing), null);
  });

  it('keeps the opener in charge when it closes the other panel', () => {
    assert.equal(shownPanelFilter(closing, opening), PANEL_FILTER.modal);
    assert.equal(shownPanelFilter(opening, closing), PANEL_FILTER.menu);
    assert.equal(shownPanelFilter(open, closing), PANEL_FILTER.menu);
    assert.equal(shownPanelFilter(closing, open), PANEL_FILTER.modal);
  });

  it('follows menu → map → pause → close sequences', () => {
    const results = runSteps([
      ['menu', opening],
      ['menu', open],
      ['modal', opening],
      ['menu', closed],
      ['menu', opening],
      ['modal', closed],
      ['menu', closing],
      ['menu', closed],
    ]);
    assert.deepEqual(results, [
      PANEL_FILTER.menu,
      PANEL_FILTER.menu,
      PANEL_FILTER.modal,
      PANEL_FILTER.modal,
      PANEL_FILTER.menu,
      PANEL_FILTER.menu,
      null,
      null,
    ]);
  });
});
