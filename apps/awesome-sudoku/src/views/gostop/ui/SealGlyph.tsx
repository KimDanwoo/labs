import { GWANG_SEAL_SVG } from '@views/gostop/config/cardStyle';

interface SealGlyphProps {
  className: string;
}

export function SealGlyph({ className }: SealGlyphProps) {
  return (
    <svg viewBox={GWANG_SEAL_SVG.viewBox} className={className}>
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
