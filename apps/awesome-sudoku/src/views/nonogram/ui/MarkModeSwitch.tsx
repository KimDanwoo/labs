import type { KeyboardEvent } from 'react';

import { keyToPosition } from '@shared/lib/rovingIndex';
import { PillTab } from '@shared/ui/pill-tab';
import { MARK_LABEL, MARK_OPTIONS } from '@views/nonogram/config/board';
import { NONOGRAM_COPY } from '@views/nonogram/config/copy';
import { LEVEL_TAB_CLASS } from '@views/nonogram/config/game';
import { useNonogramContext } from '@views/nonogram/model/hooks/useNonogramContext';
import { MarkIcon } from '@views/nonogram/ui/MarkIcon';

export function MarkModeSwitch() {
  const { mode, setMode } = useNonogramContext();

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const tabs = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
    const current = tabs.findIndex((tab) => tab === event.target);
    const next = keyToPosition(event.key, current, tabs.length);
    if (next === null) return;
    event.preventDefault();
    tabs[next]?.focus();
  };

  return (
    <div className="w-full max-w-[360px]">
      <div
        role="tablist"
        aria-label={NONOGRAM_COPY.modeGroup}
        onKeyDown={handleKeyDown}
        className="grid grid-cols-2 gap-1 rounded-[14px] bg-face p-1"
      >
        {MARK_OPTIONS.map((option) => (
          <PillTab
            key={option}
            isSelected={option === mode}
            onClick={() => setMode(option)}
            className={`${LEVEL_TAB_CLASS} gap-2`}
          >
            <MarkIcon mode={option} />
            {MARK_LABEL[option]}
          </PillTab>
        ))}
      </div>
      <p className="mt-2 text-center text-[13px] text-text-tertiary max-lg:hidden">{NONOGRAM_COPY.modeHint}</p>
    </div>
  );
}
