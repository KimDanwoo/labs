import { BONUS_TAG } from '@views/gostop/config/cardStyle';
import { BONUS_LABEL } from '@views/gostop/config/copy';
import { isBonus } from '@views/gostop/lib/cards';

interface BonusTagProps {
  id: number;
  isMini: boolean;
}

export function BonusTag({ id, isMini }: BonusTagProps) {
  const isHidden = isMini || !isBonus(id);
  if (isHidden) return null;

  return <span className={BONUS_TAG}>{BONUS_LABEL.prefix}</span>;
}
