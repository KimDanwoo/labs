import { stageMarkOf, stageMarkSpoken, stageMarkText } from '@views/gostop/lib/storyView';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';

export function StageChip() {
  const { setup } = useGostopContext();
  const mark = stageMarkOf(setup);
  if (!mark) return null;

  return (
    <span className="mr-1.5 inline-grid h-4 place-items-center rounded-[5px] bg-lemon px-1 align-[1px] text-[11px] leading-none font-black text-ink tabular-nums">
      <span aria-hidden="true">{stageMarkText(mark)}</span>
      <span className="sr-only">{stageMarkSpoken(mark)}</span>
    </span>
  );
}
