import { useId } from 'react';

import { STAMP_FRAME, STAMP_MARKS } from '@views/drive/config/stampMarks';
import { stampLook, stampViewBox } from '@views/drive/lib/passport/stampLook';
import { StampInk } from '@views/drive/ui/StampInk';
import { StampRim } from '@views/drive/ui/StampRim';

interface StampMarkProps {
  name: string;
  isStamped: boolean;
  isCore?: boolean;
  rim?: string;
}

export function StampMark({ name, isStamped, isCore = false, rim }: StampMarkProps) {
  const inkId = useId();
  const shape = STAMP_MARKS[name];
  if (!shape) return null;
  const { turn, pressure, seed } = stampLook(name);
  const state = isStamped ? 'stamp-mark is-stamped' : 'stamp-mark';
  const look = isStamped ? { transform: `rotate(${turn}deg)`, opacity: pressure } : undefined;

  return (
    <svg
      className={isCore ? `${state} is-core` : state}
      viewBox={stampViewBox(rim !== undefined)}
      style={look}
      aria-hidden="true"
    >
      {isStamped && <StampInk id={inkId} seed={seed} />}
      <g filter={isStamped ? `url(#${inkId})` : undefined}>
        <path className="stamp-mark-frame" d={STAMP_FRAME[shape.frame]} />
        <path className="stamp-mark-glyph" d={shape.glyph} />
        {isStamped && rim && <StampRim text={rim} />}
      </g>
    </svg>
  );
}
