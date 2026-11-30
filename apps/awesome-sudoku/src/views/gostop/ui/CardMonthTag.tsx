import { cn } from '@shared/lib/cn';
import { MONTH_TAG, MONTH_TAG_CORNER_CLASS } from '@views/gostop/config/cardStyle';
import { monthTagCornerOf, monthTagOf } from '@views/gostop/lib/cardArt';

interface CardMonthTagProps {
  id: number;
  isMini: boolean;
}

export function CardMonthTag({ id, isMini }: CardMonthTagProps) {
  const month = monthTagOf(id);
  const isHidden = isMini || month === null;
  if (isHidden) return null;

  return <span className={cn(MONTH_TAG, MONTH_TAG_CORNER_CLASS[monthTagCornerOf(id)])}>{month}</span>;
}
