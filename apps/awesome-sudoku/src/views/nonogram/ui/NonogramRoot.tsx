import { useNonogramGame } from '@views/nonogram/model/hooks/useNonogramGame';
import { ElapsedContext } from '@views/nonogram/model/store/elapsedContext';
import { NonogramContext } from '@views/nonogram/model/store/nonogramContext';
import type { ReactNode } from 'react';

interface NonogramRootProps {
  children: ReactNode;
}

export function NonogramRoot({ children }: NonogramRootProps) {
  const { game, elapsedSeconds } = useNonogramGame();

  return (
    <NonogramContext.Provider value={game}>
      <ElapsedContext.Provider value={elapsedSeconds}>{children}</ElapsedContext.Provider>
    </NonogramContext.Provider>
  );
}
