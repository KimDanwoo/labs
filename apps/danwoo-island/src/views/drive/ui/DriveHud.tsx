import type { ReactElement } from 'react';

const SHORTCUTS = [
  { key: 'WASD', action: '주행' },
  { key: 'Shift', action: '부스트' },
  { key: 'M', action: '지도' },
  { key: 'R', action: '복귀' },
];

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
        {SHORTCUTS.map(({ key, action }) => (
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
