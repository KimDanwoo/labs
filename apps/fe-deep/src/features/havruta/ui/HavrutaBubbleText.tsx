import { MarkdownRenderer } from '@shared/ui/markdown-renderer';

import type { HavrutaMessage } from '@features/havruta/model/types/havruta';
import styles from '@features/havruta/styles/havrutaMarkdown.module.css';

interface HavrutaBubbleTextProps {
  message: HavrutaMessage;
}

export function HavrutaBubbleText({ message }: HavrutaBubbleTextProps) {
  if (message.role === 'learner') {
    return <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.text}</p>;
  }
  return (
    <div className={styles.markdown}>
      <MarkdownRenderer content={message.text} />
    </div>
  );
}
