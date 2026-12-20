import { STAMP_INK } from '@views/drive/config/passport';

interface StampInkProps {
  id: string;
  seed: number;
}

export function StampInk({ id, seed }: StampInkProps) {
  const { bleed, grain } = STAMP_INK;

  return (
    <filter id={id} x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence
        type="fractalNoise"
        baseFrequency={bleed.frequency}
        numOctaves={bleed.octaves}
        seed={seed}
        result="warp"
      />
      <feDisplacementMap in="SourceGraphic" in2="warp" scale={bleed.scale} xChannelSelector="R" yChannelSelector="G" />
      <feGaussianBlur stdDeviation={bleed.blur} result="ink" />
      <feTurbulence
        type="fractalNoise"
        baseFrequency={grain.frequency}
        numOctaves={grain.octaves}
        seed={seed}
        result="grain"
      />
      <feColorMatrix in="grain" type="matrix" values={grain.matrix} result="cover" />
      <feComposite in="ink" in2="cover" operator="in" />
    </filter>
  );
}
