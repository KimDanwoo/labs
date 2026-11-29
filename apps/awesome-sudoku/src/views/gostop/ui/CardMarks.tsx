import { CardMonthTag } from '@views/gostop/ui/CardMonthTag';
import { GwangSeal } from '@views/gostop/ui/GwangSeal';
import { RibbonTag } from '@views/gostop/ui/RibbonTag';
import { SsangPiTag } from '@views/gostop/ui/SsangPiTag';

interface CardMarksProps {
  id: number;
  isMini: boolean;
}

export function CardMarks({ id, isMini }: CardMarksProps) {
  return (
    <span aria-hidden="true">
      <CardMonthTag id={id} isMini={isMini} />
      <RibbonTag id={id} isMini={isMini} />
      <SsangPiTag id={id} isMini={isMini} />
      <GwangSeal id={id} isMini={isMini} />
    </span>
  );
}
