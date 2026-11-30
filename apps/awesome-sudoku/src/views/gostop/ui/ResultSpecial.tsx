import { GOSTOP_COPY, SPECIAL_LABEL } from '@views/gostop/config/copy';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import type { WinKind } from '@views/gostop/model/types/gostop';
import { ChongtongCards } from '@views/gostop/ui/ChongtongCards';
import { LedgerChip } from '@views/gostop/ui/LedgerChip';

interface ResultSpecialProps {
  kind: WinKind;
  base: number;
}

export function ResultSpecial({ kind, base }: ResultSpecialProps) {
  const { chongtong } = useGostopContext();

  return (
    <div className="flex flex-wrap items-center justify-end gap-1.5">
      {chongtong && <ChongtongCards cards={chongtong.cards} size="chip" />}
      <ul className="flex flex-wrap items-center justify-end gap-1">
        <LedgerChip>
          <span className="font-semibold text-text-secondary">{SPECIAL_LABEL[kind]}</span>
          <span className="font-black text-text-primary">{`${base}${GOSTOP_COPY.points}`}</span>
        </LedgerChip>
      </ul>
    </div>
  );
}
