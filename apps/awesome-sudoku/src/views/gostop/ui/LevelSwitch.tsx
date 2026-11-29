import { useState } from 'react';
import { LuCheck } from 'react-icons/lu';

import { PillTab, PillTabList } from '@shared/ui/pill-tab';
import { LEVEL_COPY, LEVEL_LABEL, LEVEL_NOTICE } from '@views/gostop/config/copy';
import { LEVEL_OPTIONS } from '@views/gostop/config/table';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import type { Level } from '@views/gostop/model/types/ai';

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
          <PillTab
            key={option}
            isSelected={option === level}
            onClick={() => handleSelect(option)}
            className="h-11 justify-center gap-0.5 px-1 [&_svg]:hidden [&_svg]:size-3.5 aria-selected:[&_svg]:block aria-selected:[&_svg]:animate-pop-in"
          >
            <LuCheck aria-hidden="true" strokeWidth={3} />
            {LEVEL_LABEL[option]}
          </PillTab>
        ))}
      </PillTabList>
      <p role="status" className="sr-only">
        {hasChanged ? LEVEL_NOTICE[level] : ''}
      </p>
    </>
  );
}
