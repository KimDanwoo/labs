import { cn } from '@shared/lib/cn';
import { BUBBLE_TIMING } from '@views/gostop/config/rival';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import styles from '@views/gostop/styles/kibitz.module.css';
import rivalStyles from '@views/gostop/styles/rival.module.css';

export function KibitzBubble() {
  const { kibitz } = useGostopContext();
  if (!kibitz) return null;

  return (
    <span key={kibitz.id} style={BUBBLE_TIMING} className={cn(rivalStyles.bubble, styles.bubble)}>
      {kibitz.line}
    </span>
  );
}
