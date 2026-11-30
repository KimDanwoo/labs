import { cn } from '@shared/lib/cn';
import { BUBBLE_TIMING } from '@views/gostop/config/rival';
import { seatStyleOf } from '@views/gostop/lib/kibitz';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import styles from '@views/gostop/styles/kibitz.module.css';
import rivalStyles from '@views/gostop/styles/rival.module.css';

export function KibitzBubble() {
  const { kibitz, companions } = useGostopContext();
  if (!kibitz) return null;
  const seat = companions.indexOf(kibitz.speaker);

  return (
    <span
      key={kibitz.id}
      aria-hidden="true"
      style={{ ...BUBBLE_TIMING, ...seatStyleOf(seat, companions.length) }}
      className={cn(rivalStyles.bubble, styles.bubble)}
    >
      {kibitz.line}
    </span>
  );
}
