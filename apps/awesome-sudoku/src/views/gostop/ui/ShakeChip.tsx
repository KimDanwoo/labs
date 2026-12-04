import { SHAKE_COPY } from '@views/gostop/config/copy';
import { shakeTagOf } from '@views/gostop/lib/shakeView';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import type { Side } from '@views/gostop/model/types/gostop';

interface ShakeChipProps {
  side: Side;
}

export function ShakeChip({ side }: ShakeChipProps) {
  const { shakes } = useGostopContext();
  const tag = shakeTagOf(shakes[side].length);
  if (!tag) return null;

  return (
    <>
      <dt className="sr-only">{SHAKE_COPY.label}</dt>
      <dd className="inline-flex h-6 items-center rounded-full bg-hwatu-red/25 px-2 text-[12px] font-bold whitespace-nowrap text-on-felt ring-1 ring-hwatu-red/70">
        {tag.label}
      </dd>
    </>
  );
}
