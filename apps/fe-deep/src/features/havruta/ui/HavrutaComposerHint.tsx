import { cn } from '@shared/lib/cn';

import { HAVRUTA_MESSAGE_MAX_LENGTH } from '@features/havruta/config/havruta';
import { HAVRUTA_LENGTH_WARNING } from '@features/havruta/config/havrutaUi';

interface HavrutaComposerHintProps {
  id: string;
  length: number;
  isFull: boolean;
}

export function HavrutaComposerHint({ id, length, isFull }: HavrutaComposerHintProps) {
  const isNearLimit = length >= HAVRUTA_LENGTH_WARNING;
  const hint = isFull ? '대화가 길어졌어요. 정리하기로 마무리해 주세요.' : 'Enter 보내기 · Shift+Enter 줄바꿈';

  return (
    <>
      <p id={id} className={cn('min-w-0 flex-1 text-[11px] text-muted-foreground', isFull ? '' : 'max-sm:sr-only')}>
        {hint}
      </p>
      <span
        aria-hidden={!isNearLimit}
        className={
          isNearLimit ? 'text-[11px] tabular-nums text-warning' : 'text-[11px] tabular-nums text-muted-foreground/70'
        }
      >
        {length}/{HAVRUTA_MESSAGE_MAX_LENGTH}
      </span>
    </>
  );
}
