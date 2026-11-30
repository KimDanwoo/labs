import { StatusPill } from '@shared/ui/status-pill';
import { GOSTOP_COPY, STATUS_TEXT } from '@views/gostop/config/copy';
import { STATUS_PILL } from '@views/gostop/config/table';
import { gameStatus } from '@views/gostop/lib/view';
import { useFocusOnMount } from '@views/gostop/model/hooks/useFocusOnMount';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';

export function StatusReopen() {
  const { phase, turn, isChongtongClosed, openChongtong, openDecide } = useGostopContext();
  const reopenRef = useFocusOnMount<HTMLButtonElement>();

  const handleReopen = () => (isChongtongClosed ? openChongtong() : openDecide());

  return (
    <button
      ref={reopenRef}
      type="button"
      aria-label={isChongtongClosed ? GOSTOP_COPY.chongtongReopen : GOSTOP_COPY.decideReopen}
      onClick={handleReopen}
      className="grid min-h-11 place-items-center rounded-full motion-safe:animate-pulse"
    >
      <StatusPill.Root tone="lemon" className={STATUS_PILL}>
        {STATUS_TEXT[gameStatus(phase, turn)]}
      </StatusPill.Root>
    </button>
  );
}
