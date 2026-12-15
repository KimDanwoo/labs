import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { INPUT_MODE } from '@views/drive/lib/engine/game/inputs/inputTypes';
import { requireElement } from '@views/drive/lib/engine/game/utilities/requireElement';

export function bindIntroControls(start: () => void, signal: AbortSignal): void {
  const { audio } = getGame();
  const launch = requireElement(document, '.island-launch', HTMLButtonElement);
  const sound = requireElement(document, '.island-sound', HTMLButtonElement);
  const syncSound = (): void => {
    sound.setAttribute('aria-pressed', String(!audio.mute.active));
  };
  syncSound();
  audio.events.on('muteChange', syncSound);
  signal.addEventListener('abort', () => audio.events.off('muteChange', syncSound), { once: true });
  sound.addEventListener('click', () => audio.mute.toggle(), { signal });
  sound.addEventListener(
    'keydown',
    (event) => {
      if (event.code === 'Enter') event.stopPropagation();
    },
    { signal },
  );
  launch.addEventListener(
    'pointerdown',
    (event) => {
      if (event.pointerType === 'touch') getGame().inputs.updateMode(INPUT_MODE.touch);
    },
    { signal },
  );
  launch.addEventListener('click', start, { signal });
}
