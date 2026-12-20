import type { GamepadControl } from '@views/drive/config/controls';

interface GamepadControlRowProps {
  control: GamepadControl;
}

export function GamepadControlRow({ control }: GamepadControlRowProps) {
  return (
    <div className="key-row">
      <span className="key-combo">
        {control.kind === 'shared' && <kbd className="keycap">{control.key}</kbd>}
        {control.kind === 'paired' && <kbd className="is-gamepad-button is-xbox keycap">{control.xbox}</kbd>}
        {control.kind === 'paired' && (
          <kbd className="is-gamepad-button is-playstation keycap">{control.playstation}</kbd>
        )}
      </span>
      <span>{control.action}</span>
    </div>
  );
}
