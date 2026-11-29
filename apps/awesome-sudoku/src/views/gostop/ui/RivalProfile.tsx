import { cn } from '@shared/lib/cn';
import { BOARD_COPY, LEVEL_LABEL } from '@views/gostop/config/copy';
import { SIDE } from '@views/gostop/config/game';
import { SIDE_NAME_CLASS } from '@views/gostop/config/table';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import { SidePurse } from '@views/gostop/ui/SidePurse';

export function RivalProfile() {
  const { level } = useGostopContext();

  return (
    <p className="grid shrink-0 gap-[3px]">
      <span className={cn(SIDE_NAME_CLASS, 'leading-none whitespace-nowrap')}>
        {BOARD_COPY.computerName}
        <span className="font-semibold text-white/60"> · {LEVEL_LABEL[level]}</span>
      </span>
      <SidePurse side={SIDE.COMPUTER} />
    </p>
  );
}
