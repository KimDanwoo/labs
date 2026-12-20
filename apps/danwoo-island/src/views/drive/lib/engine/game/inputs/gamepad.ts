import { Events } from '@views/drive/lib/engine/game/events';
import {
  type ButtonName,
  type ButtonState,
  type GamepadType,
  type JoystickName,
  type JoystickState,
  BUTTON_NAMES,
  BUTTON_PRESSED_ZONE,
  buttonValue,
  JOYSTICK_NAMES,
  joystickState,
  lastConnected,
  mappingFor,
  typeOf,
} from '@views/drive/lib/engine/game/inputs/gamepadMapping';

function hasGamepad(): boolean {
  return navigator.getGamepads().some(Boolean);
}

export class Gamepad {
  readonly events = new Events<{
    down: [ButtonState];
    up: [ButtonState];
    change: [ButtonState];
    typeChange: [GamepadType];
  }>();
  type: GamepadType = 'default';
  readonly joysticks: Record<JoystickName, JoystickState> = {
    left: joystickState('left', 0, 0),
    right: joystickState('right', 0, 0),
  };
  readonly #buttons = new Map<ButtonName, ButtonState>(
    BUTTON_NAMES.map((name) => [name, { name, value: 0, pressed: false }]),
  );

  #isConnected = hasGamepad();

  constructor() {
    document.documentElement.classList.add(`is-gamepad-${this.type}`);
    const recount = (): void => {
      this.#isConnected = hasGamepad();
    };
    window.addEventListener('gamepadconnected', recount);
    window.addEventListener('gamepaddisconnected', recount);
  }

  update(): void {
    if (!this.#isConnected) return;
    const gamepad = lastConnected();
    if (!gamepad) return;
    const mapping = mappingFor(gamepad);
    for (const button of this.#buttons.values())
      this.#updateButton(button, buttonValue(gamepad, mapping.buttons[button.name]));
    for (const name of JOYSTICK_NAMES) {
      const [xIndex, yIndex] = mapping.joysticks[name];
      Object.assign(this.joysticks[name], joystickState(name, gamepad.axes[xIndex] ?? 0, gamepad.axes[yIndex] ?? 0));
    }
    this.#updateType(typeOf(gamepad));
  }

  #updateButton(button: ButtonState, value: number): void {
    const { value: previousValue, pressed: wasPressed } = button;
    button.value = value;
    button.pressed = value > BUTTON_PRESSED_ZONE;
    const hasJustPressed = button.pressed && !wasPressed;
    if (hasJustPressed) this.events.trigger('down', button);
    const hasJustReleased = !button.pressed && wasPressed;
    if (hasJustReleased) this.events.trigger('up', button);
    if (value !== previousValue) this.events.trigger('change', button);
  }

  #updateType(type: GamepadType): void {
    if (type === this.type) return;
    document.documentElement.classList.replace(`is-gamepad-${this.type}`, `is-gamepad-${type}`);
    this.type = type;
    this.events.trigger('typeChange', type);
  }
}
