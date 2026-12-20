import { SIDE } from '@views/gostop/config/game';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import { PassCard } from '@views/gostop/ui/PassCard';
import { PassGhost } from '@views/gostop/ui/PassGhost';

export function HandPasses() {
  const { passes } = useGostopContext();
  const orders = Array.from({ length: passes[SIDE.ME] }, (_, order) => order);

  return (
    <>
      {orders.map((order) => (
        <PassCard key={order} order={order} />
      ))}
      <PassGhost />
    </>
  );
}
