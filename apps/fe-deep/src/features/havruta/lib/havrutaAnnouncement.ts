import { isPartnerTurnOpen } from '@shared/lib/chatMessages';

import { lastPartnerText } from '@features/havruta/lib/havrutaConversation';
import type { HavrutaMessage } from '@features/havruta/model/types/havruta';

interface HavrutaAnnouncementState {
  messages: HavrutaMessage[];
  isStreaming: boolean;
  isWrappingUp: boolean;
  isFinished: boolean;
}

const MARKDOWN_MARKS = /[*`#>_]/g;

export function havrutaAnnouncement({ messages, isStreaming, isWrappingUp, isFinished }: HavrutaAnnouncementState) {
  if (isWrappingUp) return '짝이 대화를 정리하는 중이에요.';
  if (isFinished) return '정리가 끝났어요.';
  if (isStreaming) return '짝이 생각하는 중이에요.';
  if (!isPartnerTurnOpen(messages)) return '';
  return `짝: ${lastPartnerText(messages).replace(MARKDOWN_MARKS, '')}`;
}
