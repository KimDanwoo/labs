import { CARD_KIND } from '@views/gostop/config/cards';
import { GWANG_SEAL, GWANG_SEAL_SVG } from '@views/gostop/config/cardStyle';
import { cardOf } from '@views/gostop/lib/cards';

interface GwangSealProps {
  id: number;
  isMini: boolean;
}

export function GwangSeal({ id, isMini }: GwangSealProps) {
  const isGwang = cardOf(id).kind === CARD_KIND.GWANG;
  if (!isGwang) return null;

  return (
    <svg viewBox={GWANG_SEAL_SVG.viewBox} className={isMini ? GWANG_SEAL.mini : GWANG_SEAL.full}>
      <circle
        cx={GWANG_SEAL_SVG.center}
        cy={GWANG_SEAL_SVG.center}
        r={GWANG_SEAL_SVG.radius}
        strokeWidth={GWANG_SEAL_SVG.ringWidth}
        className="fill-hwatu-red stroke-white"
      />
      <path
        d={GWANG_SEAL_SVG.glyph}
        strokeWidth={GWANG_SEAL_SVG.glyphWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="fill-none stroke-white"
      />
    </svg>
  );
}
