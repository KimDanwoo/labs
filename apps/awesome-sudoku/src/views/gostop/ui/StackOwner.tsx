import { cn } from '@shared/lib/cn';
import { CUT_IN_COPY } from '@views/gostop/config/copy';
import { SIDE } from '@views/gostop/config/game';
import { stackOwnerLabel, stackOwnerOf } from '@views/gostop/lib/stackView';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import styles from '@views/gostop/styles/result.module.css';
import { RivalFace } from '@views/gostop/ui/RivalFace';

interface StackOwnerProps {
  month: number;
  count: number;
}

export function StackOwner({ month, count }: StackOwnerProps) {
  const { ppukStacks, setup, rivalCopy } = useGostopContext();
  const owner = stackOwnerOf(ppukStacks, month, count);
  if (owner === null) return null;
  const isMine = owner === SIDE.ME;

  return (
    <span
      className={cn(
        'pointer-events-none absolute -top-1.5 -right-1.5 z-[25] grid size-[18px] place-items-center rounded-full lg:size-[22px]',
        styles.stamp,
      )}
    >
      {isMine ? (
        <span
          aria-hidden="true"
          className="grid size-full place-items-center rounded-full bg-lemon text-[11px] leading-none font-black text-ink shadow-[0_0_0_2px_rgb(var(--rgb-ink))]"
        >
          {CUT_IN_COPY.mine}
        </span>
      ) : (
        <RivalFace rival={setup.rival} className="size-full" />
      )}
      <span className="sr-only">{stackOwnerLabel(owner, rivalCopy)}</span>
    </span>
  );
}
