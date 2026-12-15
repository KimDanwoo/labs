import type { ReactElement } from 'react';

import { DRIVE_SHORTCUTS } from '@views/drive/config/controls';

export function DriveHud(): ReactElement {
  return (
    <aside className="drive-hud" aria-label="주행 정보">
      <div className="drive-meter">
        <strong className="drive-speed">0</strong>
        <span>km/h</span>
        <div className="drive-track">
          <div className="drive-fill" />
        </div>
      </div>
      <div className="drive-keys">
        {DRIVE_SHORTCUTS.map(({ key, action }) => (
          <span key={key}>
            <kbd>{key}</kbd>
            {action}
          </span>
        ))}
      </div>
      <span className="drive-touch">차에서 가고 싶은 쪽으로 드래그하세요</span>
    </aside>
  );
}
