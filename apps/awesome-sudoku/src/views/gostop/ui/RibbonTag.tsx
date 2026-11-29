import { cn } from '@shared/lib/cn';
import { RIBBON_TAG } from '@views/gostop/config/cardStyle';
import { ribbonTagOf } from '@views/gostop/lib/cardArt';

interface RibbonTagProps {
  id: number;
  isMini: boolean;
}

export function RibbonTag({ id, isMini }: RibbonTagProps) {
  const tag = ribbonTagOf(id);
  const isHidden = isMini || tag === null;
  if (isHidden) return null;

  return <span className={cn(RIBBON_TAG, tag.className)}>{tag.text}</span>;
}
