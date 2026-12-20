import { cn } from '@shared/lib/cn';
import { LEVEL_LABEL } from '@views/gostop/config/copy';
import { SIDE } from '@views/gostop/config/game';
import { SIDE_NAME_CLASS } from '@views/gostop/config/table';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import { SidePurse } from '@views/gostop/ui/SidePurse';
import { StageChip } from '@views/gostop/ui/StageChip';

export function RivalProfile() {
  const { setup, rivalCopy } = useGostopContext();

  return (
    <p className="grid shrink-0 gap-[3px]">
      <span className={cn(SIDE_NAME_CLASS, 'leading-none whitespace-nowrap')}>
        <StageChip />
        {rivalCopy.name}
        <span className="font-semibold text-on-felt/60"> · {LEVEL_LABEL[setup.level]}</span>
      </span>
      <SidePurse side={SIDE.COMPUTER} />
    </p>
  );
}
