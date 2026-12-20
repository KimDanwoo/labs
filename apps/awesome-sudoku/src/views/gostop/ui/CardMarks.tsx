import { BonusTag } from '@views/gostop/ui/BonusTag';
import { CardMonthTag } from '@views/gostop/ui/CardMonthTag';
import { GwangSeal } from '@views/gostop/ui/GwangSeal';
import { PiTag } from '@views/gostop/ui/PiTag';
import { RibbonTag } from '@views/gostop/ui/RibbonTag';

interface CardMarksProps {
  id: number;
  isMini: boolean;
}

export function CardMarks({ id, isMini }: CardMarksProps) {
  return (
    <span aria-hidden="true">
      <CardMonthTag id={id} isMini={isMini} />
      <RibbonTag id={id} isMini={isMini} />
      <PiTag id={id} isMini={isMini} />
      <BonusTag id={id} isMini={isMini} />
      <GwangSeal id={id} isMini={isMini} />
    </span>
  );
}
