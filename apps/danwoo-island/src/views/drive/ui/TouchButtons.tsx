import { TOUCH_BUTTONS } from '@views/drive/config/menu';

export function TouchButtons() {
  return (
    <div className="js-touch-buttons touch-buttons">
      {TOUCH_BUTTONS.map(({ name, label, description, look }) => (
        <button
          key={name}
          type="button"
          data-name={name}
          className={`js-button ${name} ${look}`}
          aria-label={description}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
