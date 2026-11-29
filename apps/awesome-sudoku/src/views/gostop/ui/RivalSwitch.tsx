import { useState } from 'react';

import { PillTab, PillTabList } from '@shared/ui/pill-tab';
import { RIVAL_PICK_COPY, STAKE_COPY } from '@views/gostop/config/copy';
import { RIVAL_NAMES } from '@views/gostop/config/story';
import { RIVAL_OPTIONS } from '@views/gostop/config/table';
import { rivalCopy } from '@views/gostop/lib/rivalCopy';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import type { RivalId } from '@views/gostop/model/types/story';
import { RivalFace } from '@views/gostop/ui/RivalFace';

export function RivalSwitch() {
  const { setup, canPickRival, pickRival } = useGostopContext();
  const [notice, setNotice] = useState('');
  const isLocked = !canPickRival;

  const handleSelect = (target: RivalId) => {
    if (isLocked) {
      setNotice(STAKE_COPY.locked);
      return;
    }
    if (target === setup.rival) return;
    pickRival(target);
    setNotice(rivalCopy(target).versus);
  };

  return (
    <>
      <PillTabList aria-label={RIVAL_PICK_COPY.title} className="grid grid-cols-6 gap-0.5">
        {RIVAL_OPTIONS.map((rival) => (
          <PillTab
            key={rival}
            isSelected={rival === setup.rival}
            aria-disabled={isLocked}
            aria-label={RIVAL_NAMES[rival]}
            onClick={() => handleSelect(rival)}
            className="h-8 justify-center px-0 aria-disabled:cursor-not-allowed aria-disabled:opacity-40 aria-disabled:active:scale-100"
          >
            <RivalFace rival={rival} className="size-[26px]" />
          </PillTab>
        ))}
      </PillTabList>
      <p role="status" className="sr-only">
        {notice}
      </p>
    </>
  );
}
