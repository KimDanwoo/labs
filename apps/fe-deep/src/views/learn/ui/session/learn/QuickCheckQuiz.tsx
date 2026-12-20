import type { QuickCheck } from '@entities/question';

import { OrderCheckQuiz } from '@views/learn/ui/session/learn/OrderCheckQuiz';
import { OxCheckQuiz } from '@views/learn/ui/session/learn/OxCheckQuiz';

interface QuickCheckQuizProps {
  check: QuickCheck;
}

export function QuickCheckQuiz({ check }: QuickCheckQuizProps) {
  return check.type === 'order' ? <OrderCheckQuiz check={check} /> : <OxCheckQuiz check={check} />;
}
