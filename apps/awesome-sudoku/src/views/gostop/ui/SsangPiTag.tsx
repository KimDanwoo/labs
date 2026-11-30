import { GUKJIN_PI_ID } from '@views/gostop/config/cards';
import { SSANG_PI_MINI_TAG, SSANG_PI_TAG, SSANG_PI_TEXT } from '@views/gostop/config/cardStyle';
import { cardMarkOf } from '@views/gostop/lib/view';

interface SsangPiTagProps {
  id: number;
  isMini: boolean;
}

export function SsangPiTag({ id, isMini }: SsangPiTagProps) {
  const isSsangPi = cardMarkOf(id) === 'ssangPi';
  const isMiniGukjin = isMini && id === GUKJIN_PI_ID;
  if (isMiniGukjin) return <span className={SSANG_PI_MINI_TAG}>{SSANG_PI_TEXT}</span>;
  const isHidden = isMini || !isSsangPi;
  if (isHidden) return null;

  return <span className={SSANG_PI_TAG}>{SSANG_PI_TEXT}</span>;
}
