import { MARK_MODE } from '@views/nonogram/config/board';
import type { MarkMode } from '@views/nonogram/model/types/nonogram';
import { LuSquare, LuX } from 'react-icons/lu';

interface MarkIconProps {
  mode: MarkMode;
}

export function MarkIcon({ mode }: MarkIconProps) {
  if (mode === MARK_MODE.FILL) return <LuSquare aria-hidden="true" fill="currentColor" className="size-4" />;
  return <LuX aria-hidden="true" strokeWidth={2.6} className="size-4" />;
}
