import { CONTROL_TABS, GAMEPAD_CONTROLS, KEYBOARD_CONTROLS, TOUCH_CONTROLS } from '@views/drive/config/controls';
import { ControlTab } from '@views/drive/ui/ControlTab';
import { ControlTabPanel } from '@views/drive/ui/ControlTabPanel';
import { GamepadControlRow } from '@views/drive/ui/GamepadControlRow';
import { KeyControlRow } from '@views/drive/ui/KeyControlRow';

export function ControlsContent() {
  return (
    <>
      <h2 className="panel-title">조작법</h2>
      <div className="js-tabs">
        <div className="js-tabs-navigation tab-bar is-sub">
          {CONTROL_TABS.map((tab) => (
            <ControlTab key={tab.name} tab={tab} />
          ))}
        </div>
        <div className="js-tabs-content">
          <ControlTabPanel name="mouse-keyboard" isDefault>
            {KEYBOARD_CONTROLS.map((control) => (
              <KeyControlRow key={control.action} control={control} />
            ))}
          </ControlTabPanel>
          <ControlTabPanel name="touch">
            {TOUCH_CONTROLS.map((control) => (
              <KeyControlRow key={control.action} control={control} />
            ))}
          </ControlTabPanel>
          <ControlTabPanel name="gamepad">
            {GAMEPAD_CONTROLS.map((control) => (
              <GamepadControlRow key={control.action} control={control} />
            ))}
          </ControlTabPanel>
        </div>
      </div>
    </>
  );
}
