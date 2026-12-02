'use client';

import { getLocalProgress, type QuestionRecord } from '@entities/progress';
import { useMemo, useState } from 'react';

import { cardJumpRows } from '@views/learn/lib/cardJumpRows';
import { useStudySessionContext } from '@views/learn/model/hooks/useStudySessionContext';

export function useCardJump() {
  const { questions, currentIndex, cardKnownState, handleJump } = useStudySessionContext();
  const [isOpen, setIsOpen] = useState(false);
  const [records, setRecords] = useState<Record<string, QuestionRecord>>({});

  const rows = useMemo(
    () => cardJumpRows(questions, records, { index: currentIndex, state: cardKnownState }),
    [questions, records, currentIndex, cardKnownState],
  );

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) setRecords(getLocalProgress());
    setIsOpen(nextOpen);
  };

  const handleSelect = (index: number) => {
    handleJump(index);
    setIsOpen(false);
  };

  return { isOpen, handleOpenChange, rows, handleSelect };
}
