import { hasCaptured } from '@views/gostop/lib/capturedPeek';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import type { Side } from '@views/gostop/model/types/gostop';

interface CapturedOpenerProps {
  side: Side;
}

export function CapturedOpener({ side }: CapturedOpenerProps) {
  const { captured, openCaptured } = useGostopContext();
  if (!hasCaptured(captured[side])) return null;

  return (
    <button
      type="button"
      tabIndex={-1}
      aria-hidden="true"
      onClick={openCaptured}
      className="absolute inset-0 z-10 cursor-zoom-in rounded-[18px] transition-colors duration-150 hover:bg-on-felt/4"
    />
  );
}
