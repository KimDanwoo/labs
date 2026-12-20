import { carryLabelOf, isCarried, nextCarryOfWallet } from '@views/gostop/lib/carryView';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';

export function DealCarry() {
  const { wallet } = useGostopContext();
  const carry = nextCarryOfWallet(wallet);
  if (!isCarried(carry)) return null;

  return (
    <p
      aria-hidden="true"
      className="flex h-7 items-center rounded-full bg-hwatu-red px-3 text-[12px] font-black whitespace-nowrap text-white"
    >
      {carryLabelOf(carry)}
    </p>
  );
}
