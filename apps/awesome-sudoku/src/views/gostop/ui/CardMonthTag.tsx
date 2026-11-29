import { cn } from '@shared/lib/cn';
import { MONTH_TAG, MONTH_TAG_CORNER_CLASS } from '@views/gostop/config/cardStyle';
import { monthTagCornerOf } from '@views/gostop/lib/cardArt';
import { monthOf } from '@views/gostop/lib/cards';

interface CardMonthTagProps {
  id: number;
  isMini: boolean;
}

export function CardMonthTag({ id, isMini }: CardMonthTagProps) {
  if (isMini) return null;

  return <span className={cn(MONTH_TAG, MONTH_TAG_CORNER_CLASS[monthTagCornerOf(id)])}>{monthOf(id)}</span>;
}
