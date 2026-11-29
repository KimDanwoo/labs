import { LuSwords } from 'react-icons/lu';

import { Card } from '@shared/ui/card';
import { LEVEL_COPY, LEVEL_HINT } from '@views/gostop/config/copy';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import { LevelSwitch } from '@views/gostop/ui/LevelSwitch';

export function GostopLevel() {
  const { level } = useGostopContext();

  return (
    <Card className="grid gap-2 px-5 py-3">
      <p className="flex items-center gap-2 text-[15px] leading-5 font-bold text-text-primary [&_svg]:size-4 [&_svg]:text-text-tertiary">
        <LuSwords aria-hidden="true" />
        {LEVEL_COPY.title}
      </p>
      <LevelSwitch />
      <p className="text-[13px] leading-snug text-text-secondary">{LEVEL_HINT[level]}</p>
    </Card>
  );
}
