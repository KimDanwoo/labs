import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import { ShakeAskPanel } from '@views/gostop/ui/ShakeAskPanel';

export function ShakeAsk() {
  const { shakeAsk } = useGostopContext();
  if (shakeAsk === null) return null;

  return <ShakeAskPanel key={shakeAsk} card={shakeAsk} />;
}
