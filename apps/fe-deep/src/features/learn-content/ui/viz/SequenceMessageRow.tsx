import { ArrowLeft, ArrowRight } from 'lucide-react';

import type { SequenceMessage } from '@entities/question';
import { cn } from '@shared/lib/cn';

import { MESSAGE_ENTER_CLASS } from '@features/learn-content/config/vizMotion';

interface SequenceMessageRowProps {
  message: SequenceMessage;
  isEntering: boolean;
}

export function SequenceMessageRow({ message, isEntering }: SequenceMessageRowProps) {
  const isRightward = message.direction === 'right';

  return (
    <li className={cn('col-start-2 flex flex-col gap-0.5 px-2', isEntering && MESSAGE_ENTER_CLASS[message.direction])}>
      <span className="text-center font-mono text-xs font-semibold">{message.label}</span>
      <span className="text-center text-[11px] leading-snug text-muted-foreground">{message.detail}</span>
      <span className="flex items-center text-primary" aria-hidden="true">
        {!isRightward && <ArrowLeft className="-mr-1 h-4 w-4" />}
        <span className="h-0.5 flex-1 bg-primary" />
        {isRightward && <ArrowRight className="-ml-1 h-4 w-4" />}
      </span>
    </li>
  );
}
