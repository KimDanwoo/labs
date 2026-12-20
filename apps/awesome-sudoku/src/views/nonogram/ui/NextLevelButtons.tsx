import { Button } from '@shared/ui/button';
import { NONOGRAM_COPY } from '@views/nonogram/config/copy';
import { LEVEL_LABEL, LEVEL_OPTIONS } from '@views/nonogram/config/game';
import { useNonogramContext } from '@views/nonogram/model/hooks/useNonogramContext';

export function NextLevelButtons() {
  const { level, startGame } = useNonogramContext();

  return (
    <section className="grid gap-2.5">
      <h3 className="text-[13px] font-semibold text-text-tertiary">{NONOGRAM_COPY.resultNext}</h3>
      <div className="grid grid-cols-3 gap-2">
        {LEVEL_OPTIONS.map((option) => (
          <Button key={option} size="l" variant={option === level ? 'fill' : 'weak'} onClick={() => startGame(option)}>
            {LEVEL_LABEL[option]}
          </Button>
        ))}
      </div>
    </section>
  );
}
