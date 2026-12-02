import { ArrowUp, Square } from 'lucide-react';

import { Button } from '@shared/ui/Button';

interface ChatSendButtonProps {
  canSend: boolean;
  isStreaming: boolean;
  onStop: () => void;
}

export function ChatSendButton({ canSend, isStreaming, onStop }: ChatSendButtonProps) {
  if (isStreaming) {
    return (
      <Button type="button" variant="outline" size="sm" onClick={onStop} className="gap-1.5">
        <Square className="size-3 fill-current" />
        멈추기
      </Button>
    );
  }
  return (
    <Button type="submit" size="sm" disabled={!canSend} className="gap-1.5">
      <ArrowUp />
      보내기
    </Button>
  );
}
