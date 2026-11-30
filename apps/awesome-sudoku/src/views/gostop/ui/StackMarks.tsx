import { useRef } from 'react';

import { stackMarkIds } from '@views/gostop/lib/stackMarks';
import { useCardLanded } from '@views/gostop/model/hooks/useCardLanded';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import styles from '@views/gostop/styles/table.module.css';
import { PeekMark } from '@views/gostop/ui/PeekMark';

interface StackMarksProps {
  ids: readonly number[];
}

export function StackMarks({ ids }: StackMarksProps) {
  const { gathering, choice } = useGostopContext();
  const scopeRef = useRef<HTMLSpanElement>(null);
  const isLanded = useCardLanded(scopeRef, ids.at(-1));
  const covered = stackMarkIds(ids, gathering, choice);
  const isEmpty = covered.length === 0;
  if (isEmpty) return null;

  return (
    <span
      ref={scopeRef}
      aria-hidden="true"
      data-landed={isLanded}
      data-dimmed={choice !== null}
      className={styles.stackMarks}
    >
      {isLanded && covered.map((id) => <PeekMark key={id} id={id} />)}
    </span>
  );
}
