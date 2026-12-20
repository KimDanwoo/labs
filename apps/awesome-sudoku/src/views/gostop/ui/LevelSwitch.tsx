import { useState } from 'react';

import { PillTabList } from '@shared/ui/pill-tab';
import { LEVEL_COPY, LEVEL_LABEL, LEVEL_NOTICE } from '@views/gostop/config/copy';
import { LEVEL_OPTIONS } from '@views/gostop/config/table';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import type { Level } from '@views/gostop/model/types/ai';
import { Setting } from '@views/gostop/ui/setting';

export function LevelSwitch() {
  const { level, setLevel } = useGostopContext();
  const [hasChanged, setHasChanged] = useState(false);

  const handleSelect = (target: Level) => {
    if (target === level) return;
    setLevel(target);
    setHasChanged(true);
  };

  return (
    <>
      <PillTabList aria-label={LEVEL_COPY.title} className="grid grid-cols-4 gap-1">
        {LEVEL_OPTIONS.map((option) => (
          <Setting.Tab key={option} isSelected={option === level} onClick={() => handleSelect(option)}>
            {LEVEL_LABEL[option]}
          </Setting.Tab>
        ))}
      </PillTabList>
      <p role="status" className="sr-only">
        {hasChanged ? LEVEL_NOTICE[level] : ''}
      </p>
    </>
  );
}
