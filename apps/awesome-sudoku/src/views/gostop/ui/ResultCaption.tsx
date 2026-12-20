import { cn } from '@shared/lib/cn';
import { nextCarryOfWallet } from '@views/gostop/lib/carryView';
import { allInNoteOf } from '@views/gostop/lib/moneyView';
import { resultCaptionOf } from '@views/gostop/lib/settleView';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import styles from '@views/gostop/styles/money.module.css';

export function ResultCaption() {
  const { result, settlement, wallet, rivalCopy, setup, stageClear } = useGostopContext();
  if (stageClear) return null;
  const note = allInNoteOf(settlement, { rival: rivalCopy, setup, stageClear });

  if (!note) {
    return (
      <p className="text-[13px] font-semibold opacity-80 break-keep">
        {resultCaptionOf(result, settlement, nextCarryOfWallet(wallet))}
      </p>
    );
  }

  return (
    <p
      data-mood={note.mood}
      className={cn('rounded-xl px-3 py-1.5 text-[13px] leading-[1.45] font-semibold break-keep', styles[note.mood])}
    >
      <span className={cn('mr-1.5 inline-block rounded-md px-1.5 py-0.5 text-[13px] font-black', styles.badge)}>
        {note.badge}
      </span>
      {note.note}
    </p>
  );
}
