import { useId } from 'react';

import { GUKJIN_COPY } from '@views/gostop/config/copy';
import { SIDE } from '@views/gostop/config/game';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import { GukjinSwitch } from '@views/gostop/ui/GukjinSwitch';

export function DecideGukjin() {
  const { gukjin } = useGostopContext();
  const noteId = useId();
  const view = gukjin[SIDE.ME];
  if (!view) return null;

  return (
    <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-2xl bg-weak px-4 py-2">
      <p className="text-[14px] font-semibold text-text-secondary">{GUKJIN_COPY.decideLabel}</p>
      <GukjinSwitch tone="sheet" describedBy={view.block ? noteId : undefined} />
      {view.block && (
        <p id={noteId} className="w-full text-[12px] font-semibold text-text-tertiary break-keep">
          {GUKJIN_COPY.block[view.block]}
        </p>
      )}
    </div>
  );
}
