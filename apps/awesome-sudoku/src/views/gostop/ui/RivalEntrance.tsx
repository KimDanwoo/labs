import type { ReactNode } from 'react';

import { cn } from '@shared/lib/cn';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import styles from '@views/gostop/styles/story.module.css';

interface RivalEntranceProps {
  children: ReactNode;
}

export function RivalEntrance({ children }: RivalEntranceProps) {
  const { entrance, setup } = useGostopContext();
  const isEntering = entrance?.rival === setup.rival;

  return (
    <span
      key={entrance?.count ?? 0}
      className={cn('relative block shrink-0 rounded-full', isEntering && styles.entrance)}
    >
      {children}
    </span>
  );
}
