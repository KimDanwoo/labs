'use client';

import { cn } from '@shared/lib/cn';
import { Card } from '@shared/ui/Card';
import { AnimatePresence, motion } from 'framer-motion';
import type { ReactNode } from 'react';

import { CARD_SLIDE_MOTION } from '@views/learn/config/motion';
import { SESSION_CARD_CLASS, SESSION_CARD_FRAME_CLASS } from '@views/learn/config/sessionLayout';
import { useSessionLayout } from '@views/learn/model/hooks/useSessionLayout';
import { useStudySessionContext } from '@views/learn/model/hooks/useStudySessionContext';
import { SessionSnapshotProvider } from '@views/learn/ui/session/SessionSnapshotProvider';

interface StudySessionCardProps {
  children: ReactNode;
}

export function StudySessionCard({ children }: StudySessionCardProps) {
  const session = useStudySessionContext();
  const layout = useSessionLayout();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={`${session.currentIndex}-${session.stepIndex}`}
        className={SESSION_CARD_FRAME_CLASS[layout]}
        {...CARD_SLIDE_MOTION}
      >
        <SessionSnapshotProvider session={session}>
          <Card className={cn('relative shadow-sm', SESSION_CARD_CLASS[layout])}>{children}</Card>
        </SessionSnapshotProvider>
      </motion.div>
    </AnimatePresence>
  );
}
