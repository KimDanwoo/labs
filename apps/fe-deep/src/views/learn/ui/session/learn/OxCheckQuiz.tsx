import { useState } from 'react';

import type { OxCheck } from '@entities/question';
import { Button } from '@shared/ui/Button';

import { OX_CHOICES } from '@views/learn/config/quickCheck';
import { selectedVariant } from '@views/learn/lib/selectedVariant';
import { QuizResult } from '@views/learn/ui/session/learn/QuizResult';

interface OxCheckQuizProps {
  check: OxCheck;
}

export function OxCheckQuiz({ check }: OxCheckQuizProps) {
  const [choice, setChoice] = useState<boolean | null>(null);
  const hasAnswered = choice !== null;

  return (
    <fieldset className="space-y-3 rounded-lg border border-border/60 p-4">
      <legend className="px-1 text-sm font-semibold">{check.text}</legend>
      <div className="grid grid-cols-2 gap-2">
        {OX_CHOICES.map(({ value, label }) => (
          <Button
            key={label}
            variant={selectedVariant(choice === value)}
            aria-pressed={choice === value}
            onClick={() => setChoice(value)}
            className="text-lg font-semibold"
          >
            {label}
          </Button>
        ))}
      </div>
      {hasAnswered && (
        <QuizResult isCorrect={choice === check.answer} detail={`정답은 ${check.answer ? 'O' : 'X'}. ${check.why}`} />
      )}
    </fieldset>
  );
}
