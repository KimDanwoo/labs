import { SHOWCASE_CONTROLS } from '@views/drive/config/showcase';

export function ShowcaseControls() {
  return (
    <div className="js-showcase-controls showcase-controls" role="group" aria-label="유리병 편지">
      <p className="js-showcase-caption showcase-caption" role="status" aria-live="polite" />
      <div className="showcase-keys">
        {SHOWCASE_CONTROLS.map(({ name, label, description, keyboard, gamepad }) => (
          <button
            key={name}
            type="button"
            data-name={name}
            className="js-showcase-button btn btn-float showcase-key"
            aria-label={description}
          >
            <kbd className="keycap is-keyboard">{keyboard}</kbd>
            <kbd className="keycap is-gamepad">{gamepad}</kbd>
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
