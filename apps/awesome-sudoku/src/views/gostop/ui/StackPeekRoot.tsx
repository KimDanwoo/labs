import type { ReactNode } from 'react';

import { useStackPeek } from '@views/gostop/model/hooks/useStackPeek';
import { StackPeekContext } from '@views/gostop/model/store/stackPeekContext';

interface StackPeekRootProps {
  children: ReactNode;
}

export function StackPeekRoot({ children }: StackPeekRootProps) {
  const peek = useStackPeek();

  return <StackPeekContext.Provider value={peek}>{children}</StackPeekContext.Provider>;
}
