import { PI_MINI_TAG, PI_TAG } from '@views/gostop/config/cardStyle';
import { piTagOf } from '@views/gostop/lib/cardArt';

interface PiTagProps {
  id: number;
  isMini: boolean;
}

export function PiTag({ id, isMini }: PiTagProps) {
  const tag = piTagOf(id);
  if (tag === null) return null;
  if (!isMini) return <span className={PI_TAG}>{tag.text}</span>;
  if (!tag.isShownMini) return null;

  return <span className={PI_MINI_TAG}>{tag.text}</span>;
}
