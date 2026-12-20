'use client';

import { MessageSquareX } from 'lucide-react';

import { useAskAiContext } from '@features/ask-ai';
import { Button } from '@shared/ui/Button';

import { SESSION_HEADER_ACTION_CLASS } from '@views/learn/config/sessionLayout';

export function StudySessionAskExit() {
  const { isOpen, close } = useAskAiContext();

  if (!isOpen) return null;

  return (
    <Button variant="ghost" size="sm" onClick={close} className={SESSION_HEADER_ACTION_CLASS}>
      <MessageSquareX className="h-3.5 w-3.5" />
      질문 마치기
    </Button>
  );
}
