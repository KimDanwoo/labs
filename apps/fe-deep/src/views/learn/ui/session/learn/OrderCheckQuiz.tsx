import { useState } from 'react';

import type { OrderCheck } from '@entities/question';
import { shuffleArray } from '@shared/lib/shuffle';
import { Button } from '@shared/ui/Button';

import { gradeOrder } from '@views/learn/lib/gradeOrder';
import { QuizResult } from '@views/learn/ui/session/learn/QuizResult';

interface OrderCheckQuizProps {
  check: OrderCheck;
}

export function OrderCheckQuiz({ check }: OrderCheckQuizProps) {
  const [options] = useState(() => shuffleArray(check.items));
  const [picked, setPicked] = useState<string[]>([]);
  const grade = gradeOrder(picked, check.items);
  const isGraded = grade !== 'pending';

  const handlePick = (item: string) => setPicked([...picked, item]);
  const handleReset = () => setPicked([]);

  return (
    <fieldset className="space-y-3 rounded-lg border border-border/60 p-4">
      <legend className="px-1 text-sm font-semibold">{check.prompt}</legend>
      <ol aria-label="고른 순서" className="flex min-h-8 flex-wrap gap-1.5 text-sm">
        {picked.map((item, index) => (
          <li key={item} className="rounded-md bg-muted/60 px-2 py-1 tabular-nums">{`${index + 1}. ${item}`}</li>
        ))}
      </ol>
      <div className="flex flex-wrap gap-1.5">
        {options.map((item) => (
          <Button
            key={item}
            variant="outline"
            size="sm"
            disabled={picked.includes(item)}
            onClick={() => handlePick(item)}
          >
            {item}
          </Button>
        ))}
      </div>
      {isGraded && <QuizResult isCorrect={grade === 'correct'} detail={`정답: ${check.items.join(' → ')}`} />}
      {picked.length > 0 && (
        <Button variant="ghost" size="sm" onClick={handleReset}>
          다시 고르기
        </Button>
      )}
    </fieldset>
  );
}
