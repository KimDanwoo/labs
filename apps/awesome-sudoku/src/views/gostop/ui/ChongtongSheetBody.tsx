import { CHONGTONG_COPY } from '@views/gostop/config/copy';
import { useFocusOnMount } from '@views/gostop/model/hooks/useFocusOnMount';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import { ChongtongCards } from '@views/gostop/ui/ChongtongCards';
import { ChongtongChoices } from '@views/gostop/ui/ChongtongChoices';

export function ChongtongSheetBody() {
  const { chongtong } = useGostopContext();
  const bodyRef = useFocusOnMount<HTMLDivElement>();
  if (!chongtong) return null;

  return (
    <div ref={bodyRef} tabIndex={-1} className="grid gap-3 outline-none">
      <div className="grid justify-items-center gap-2 rounded-2xl bg-weak px-3 pt-3 pb-2.5">
        <ChongtongCards cards={chongtong.cards} size="sheet" />
        <p className="text-[14px] font-bold text-text-secondary">{`${chongtong.month}${CHONGTONG_COPY.monthTail}`}</p>
      </div>
      <ChongtongChoices />
    </div>
  );
}
