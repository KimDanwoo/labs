import { useCallback, useMemo, useState } from 'react';

export interface NewGameConfirm<Level> {
  isOpen: boolean;
  level: Level;
  request: (level: Level) => void;
  accept: () => void;
  dismiss: () => void;
}

export const useNewGameConfirm = <Level>(
  isInProgress: boolean,
  currentLevel: Level,
  startGame: (level: Level) => void,
): NewGameConfirm<Level> => {
  const [isOpen, setIsOpen] = useState(false);
  const [level, setLevel] = useState(currentLevel);

  const request = useCallback(
    (target: Level) => {
      if (!isInProgress) {
        startGame(target);
        return;
      }
      setLevel(target);
      setIsOpen(true);
    },
    [isInProgress, startGame],
  );

  const accept = useCallback(() => {
    setIsOpen(false);
    startGame(level);
  }, [level, startGame]);

  const dismiss = useCallback(() => setIsOpen(false), []);

  return useMemo(() => ({ isOpen, level, request, accept, dismiss }), [isOpen, level, request, accept, dismiss]);
};
