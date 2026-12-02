import type { ChatMessage } from '@shared/lib/chatMessages';
import styles from '@shared/ui/chat/ChatBubbleText.module.css';
import { MarkdownRenderer } from '@shared/ui/markdown-renderer';

interface ChatBubbleTextProps {
  message: ChatMessage;
}

export function ChatBubbleText({ message }: ChatBubbleTextProps) {
  if (message.role === 'learner') {
    return <p className="whitespace-pre-wrap break-keep text-[15px] leading-7">{message.text}</p>;
  }
  return (
    <div className={styles.markdown}>
      <MarkdownRenderer content={message.text} />
    </div>
  );
}
