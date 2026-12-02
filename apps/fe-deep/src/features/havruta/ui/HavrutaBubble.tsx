import { memo } from 'react';

import { cn } from '@shared/lib/cn';

import { HAVRUTA_ROLE_LABEL } from '@features/havruta/config/havruta';
import { HAVRUTA_BUBBLE_CLASS, HAVRUTA_ENTER_CLASS, HAVRUTA_ROW_CLASS } from '@features/havruta/config/havrutaUi';
import type { HavrutaMessage } from '@features/havruta/model/types/havruta';
import { HavrutaBubbleText } from '@features/havruta/ui/HavrutaBubbleText';
import { HavrutaTypingDots } from '@features/havruta/ui/HavrutaTypingDots';

interface HavrutaBubbleProps {
  message: HavrutaMessage;
  isTyping: boolean;
}

export const HavrutaBubble = memo(function HavrutaBubble({ message, isTyping }: HavrutaBubbleProps) {
  return (
    <div className={cn('flex', HAVRUTA_ROW_CLASS[message.role], HAVRUTA_ENTER_CLASS)}>
      <div className={HAVRUTA_BUBBLE_CLASS[message.role]}>
        <p className="mb-1 text-[11px] font-semibold text-muted-foreground">{HAVRUTA_ROLE_LABEL[message.role]}</p>
        <HavrutaBubbleText message={message} />
        {isTyping && <HavrutaTypingDots />}
      </div>
    </div>
  );
});
