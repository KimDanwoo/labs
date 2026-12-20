import { requireElement } from '@views/drive/lib/engine/game/utilities/requireElement';

export const STARTUP = { assets: 'assets', graphics: 'graphics', ready: 'ready', error: 'error' } as const;

type StartupStage = (typeof STARTUP)[keyof typeof STARTUP];

const SLOW_STARTUP_MS = 12_000;
const MESSAGE_BY_STAGE = {
  assets: '풍경을 불러오고 있어요',
  graphics: '섬을 준비하고 있어요',
  ready: '',
  error: '준비를 마치지 못했어요',
} satisfies Record<StartupStage, string>;

const status = requireElement(document, '.js-startup', HTMLElement);
const label = requireElement(status, '.js-startup-label', HTMLElement);
const retry = requireElement(status, '.js-startup-retry', HTMLElement);

const INTRO_CARD_STAGES = new Set<StartupStage>([STARTUP.graphics, STARTUP.ready]);

let stage: StartupStage = STARTUP.assets;

const isSettled = (value: StartupStage): boolean => value === STARTUP.ready || value === STARTUP.error;

const slowTimer = setTimeout(() => {
  if (isSettled(stage)) return;
  label.textContent = '준비가 조금 오래 걸리고 있어요';
  status.hidden = false;
  retry.hidden = false;
}, SLOW_STARTUP_MS);

export function setStartupStage(next: StartupStage): void {
  const isRepeated = next === stage && document.documentElement.dataset.startup === next;
  if (isRepeated) return;
  stage = next;
  document.documentElement.dataset.startup = next;
  performance.mark(`danwoo-island:${next}`);
  label.textContent = MESSAGE_BY_STAGE[next];
  status.hidden = INTRO_CARD_STAGES.has(next);
  retry.hidden = next !== STARTUP.error;
  if (isSettled(next)) clearTimeout(slowTimer);
  if (next === STARTUP.error) {
    window.dispatchEvent(new CustomEvent('danwoo-island:error', { detail: { code: 'STARTUP_FAILED' } }));
  }
}

setStartupStage(STARTUP.assets);
