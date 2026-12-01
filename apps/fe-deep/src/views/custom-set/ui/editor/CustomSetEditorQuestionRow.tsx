import { Check } from 'lucide-react';

import { DifficultyBadge, type Question } from '@entities/question';
import { cn } from '@shared/lib/cn';

import { useCustomSetEditorContext } from '@views/custom-set/model/hooks/useCustomSetEditorContext';

interface CustomSetEditorQuestionRowProps {
  question: Question;
}

export function CustomSetEditorQuestionRow({ question }: CustomSetEditorQuestionRowProps) {
  const { selected, toggle } = useCustomSetEditorContext();
  const isSelected = selected.has(question.id);

  return (
    <li>
      <button
        type="button"
        aria-pressed={isSelected}
        onClick={() => toggle(question.id)}
        className={cn(
          'flex w-full items-start gap-3 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors duration-200',
          isSelected ? 'border-primary bg-primary-subtle' : 'border-border/60 hover:bg-accent',
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2',
            isSelected ? 'border-primary bg-primary text-primary-foreground' : 'border-border',
          )}
        >
          {isSelected && <Check className="h-3.5 w-3.5" />}
        </span>
        <span className="flex-1 leading-relaxed">{question.question}</span>
        <DifficultyBadge difficulty={question.difficulty} />
      </button>
    </li>
  );
}
