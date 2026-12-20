import Image from 'next/image';

import { cn } from '@shared/lib/cn';
import { CARD_ART, CARD_ART_MIRRORED, CARD_FACE, HWATU_IMAGE } from '@views/gostop/config/cardStyle';
import { cardArtOf } from '@views/gostop/lib/cardArt';
import { cardLabel } from '@views/gostop/lib/view';
import { CardMarks } from '@views/gostop/ui/CardMarks';

interface HwatuCardProps {
  id: number;
  isMini?: boolean;
  className?: string;
}

export function HwatuCard({ id, isMini = false, className }: HwatuCardProps) {
  const art = cardArtOf(id);

  return (
    <span role="img" aria-label={cardLabel(id)} className={cn(CARD_FACE, className)}>
      <Image
        src={art.src}
        alt=""
        fill
        unoptimized
        sizes={HWATU_IMAGE.sizes}
        loading="eager"
        draggable={false}
        className={cn(CARD_ART, art.isMirrored && CARD_ART_MIRRORED)}
      />
      <CardMarks id={id} isMini={isMini} />
    </span>
  );
}
