import { useId, type MouseEvent } from 'react';

import { Button } from '@shared/ui/button';
import { SHAKE_ASK_COPY, SHAKE_COPY } from '@views/gostop/config/copy';
import { SHAKE_MULTIPLIER } from '@views/gostop/config/score';
import { isKeyboardClick } from '@views/gostop/lib/focus';
import { useFocusOnMount } from '@views/gostop/model/hooks/useFocusOnMount';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';

export function ShakeAskActions() {
  const { answerShake, requestHandFocus } = useGostopContext();
  const shakeRef = useFocusOnMount<HTMLButtonElement>();
  const plainNoteId = useId();

  const handleShake = (event: MouseEvent<HTMLButtonElement>) => {
    if (isKeyboardClick(event)) requestHandFocus();
    answerShake(true);
  };

  const handlePlain = (event: MouseEvent<HTMLButtonElement>) => {
    if (isKeyboardClick(event)) requestHandFocus();
    answerShake(false);
  };

  return (
    <div className="grid gap-1.5">
      <div className="grid grid-cols-[1fr_1.35fr] gap-2">
        <Button
          variant="weak"
          size="m"
          aria-describedby={plainNoteId}
          onClick={handlePlain}
          className="h-11 bg-on-felt/12 text-on-felt hover:bg-on-felt/20"
        >
          {SHAKE_ASK_COPY.plain}
        </Button>
        <Button ref={shakeRef} size="m" onClick={handleShake} className="h-11 bg-lemon font-extrabold text-ink">
          {`${SHAKE_ASK_COPY.shake} ${SHAKE_COPY.times}${SHAKE_MULTIPLIER}`}
        </Button>
      </div>
      <p id={plainNoteId} className="text-[12px] leading-snug font-semibold text-on-felt/60 break-keep">
        {SHAKE_ASK_COPY.plainNote}
      </p>
    </div>
  );
}
