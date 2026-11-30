import { CARD_KIND } from '@views/gostop/config/cards';
import { GWANG_SEAL } from '@views/gostop/config/cardStyle';
import { cardOf } from '@views/gostop/lib/cards';
import { SealGlyph } from '@views/gostop/ui/SealGlyph';

interface GwangSealProps {
  id: number;
  isMini: boolean;
}

export function GwangSeal({ id, isMini }: GwangSealProps) {
  const isGwang = cardOf(id).kind === CARD_KIND.GWANG;
  if (!isGwang) return null;

  return <SealGlyph className={isMini ? GWANG_SEAL.mini : GWANG_SEAL.full} />;
}
