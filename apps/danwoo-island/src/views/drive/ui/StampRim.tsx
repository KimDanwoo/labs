import { useId } from 'react';

import { rimPath } from '@views/drive/lib/passport/stampLook';

interface StampRimProps {
  text: string;
}

export function StampRim({ text }: StampRimProps) {
  const pathId = useId();

  return (
    <>
      <path id={pathId} className="stamp-mark-rim-path" d={rimPath()} />
      <text className="stamp-mark-rim">
        <textPath href={`#${pathId}`} startOffset="25%" textAnchor="middle">
          {text}
        </textPath>
      </text>
    </>
  );
}
