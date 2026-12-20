import { isPeekableStack, peekToggleLabel } from '@views/gostop/lib/stackPeek';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import { useStackPeekContext } from '@views/gostop/model/hooks/useStackPeekContext';
import styles from '@views/gostop/styles/stackPeek.module.css';

interface StackPeekToggleProps {
  month: number;
  ids: readonly number[];
}

export function StackPeekToggle({ month, ids }: StackPeekToggleProps) {
  const { gathering, choice } = useGostopContext();
  const { panelId, openMonth, toggle } = useStackPeekContext();
  const isPeekable = isPeekableStack(ids, gathering, choice);
  if (!isPeekable) return null;

  const handleToggle = () => toggle(month, ids);

  return (
    <button
      type="button"
      data-peek-toggle
      aria-expanded={openMonth === month}
      aria-controls={panelId}
      aria-label={peekToggleLabel(month, ids.length)}
      onClick={handleToggle}
      className={styles.toggle}
    />
  );
}
