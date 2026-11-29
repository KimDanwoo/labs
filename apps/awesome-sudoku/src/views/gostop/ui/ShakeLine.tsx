import { shakeReasonOf } from '@views/gostop/lib/shakeView';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import { ShakeStamp } from '@views/gostop/ui/ShakeStamp';

export function ShakeLine() {
  const { result, shakes } = useGostopContext();
  if (!result?.winner) return null;
  if (result.shakes === 0) return null;

  return (
    <li className="inline-flex items-center gap-1">
      <ShakeStamp count={result.shakes} />
      <span className="text-[12px] font-semibold whitespace-nowrap text-text-tertiary">
        {shakeReasonOf(shakes[result.winner])}
      </span>
    </li>
  );
}
