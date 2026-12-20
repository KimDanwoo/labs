export const PANEL_STATE = { open: 'open', opening: 'opening', closed: 'closed', closing: 'closing' } as const;

export type PanelState = (typeof PANEL_STATE)[keyof typeof PANEL_STATE];

export const PANEL_FILTER = { menu: 'menu', modal: 'modal' } as const;

export type PanelFilter = (typeof PANEL_FILTER)[keyof typeof PANEL_FILTER];

export function isShown(state: PanelState): boolean {
  return state === PANEL_STATE.open || state === PANEL_STATE.opening;
}

export function shownPanelFilter(menu: PanelState, modal: PanelState): PanelFilter | null {
  if (isShown(modal)) return PANEL_FILTER.modal;
  if (isShown(menu)) return PANEL_FILTER.menu;
  return null;
}

export function onNextFrame(callback: () => void): void {
  requestAnimationFrame(() => requestAnimationFrame(callback));
}

export function afterAnimations(element: Element, callback: () => void): void {
  onNextFrame(() => {
    void Promise.allSettled(element.getAnimations().map((animation) => animation.finished)).then(callback);
  });
}
