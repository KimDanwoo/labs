import type { ReactElement } from 'react';

import { AudioToggleIcons } from '@views/drive/ui/AudioToggleIcons';

export function IslandWelcome(): ReactElement {
  return (
    <section className="island-welcome" aria-label="섬으로 출발">
      <div className="island-wordmark" aria-hidden="true">
        Danwoo <em>Island</em>
        <svg viewBox="0 0 100 64" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round">
          <path d="M5 37q14-5 24 6 5-16 22-19M50 10q10-3 18 5 6-10 17-10" />
        </svg>
      </div>
      <div className="island-departure">
        <button className="island-launch" type="button">
          <span>드라이브 시작</span>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M3 12h17m-7-7 7 7-7 7"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <button className="island-sound" type="button" aria-label="소리">
          <AudioToggleIcons />
        </button>
      </div>
    </section>
  );
}
