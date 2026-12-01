import { ChevronDown } from 'lucide-react';
import { useId, useState } from 'react';

import { cn } from '@shared/lib/cn';
import { Button } from '@shared/ui/Button';

import type { QuestionGroup } from '@views/custom-set/lib/groupQuestions';
import { useCustomSetEditorContext } from '@views/custom-set/model/hooks/useCustomSetEditorContext';
import { CustomSetEditorQuestionRow } from '@views/custom-set/ui/editor/CustomSetEditorQuestionRow';

interface CustomSetEditorGroupProps {
  group: QuestionGroup;
}

export function CustomSetEditorGroup({ group }: CustomSetEditorGroupProps) {
  const { query, selected, setMany } = useCustomSetEditorContext();
  const [isExpanded, setIsExpanded] = useState(false);
  const listId = useId();
  const ids = group.questions.map((question) => question.id);
  const pickedCount = ids.filter((id) => selected.has(id)).length;
  const isAllPicked = pickedCount === ids.length;
  const pickAllLabel = isAllPicked ? '모두 해제' : '모두 선택';
  const isSearching = query.trim().length > 0;
  const isOpen = isExpanded || isSearching;

  return (
    <section aria-label={group.category.title} className="rounded-lg border border-border/60">
      <div className="flex items-center gap-2 px-2 py-1.5">
        <Button
          variant="ghost"
          aria-expanded={isOpen}
          aria-controls={listId}
          disabled={isSearching}
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex-1 justify-start gap-2"
        >
          <span aria-hidden="true">{group.category.icon}</span>
          <span className="font-semibold">{group.category.title}</span>
          <span className="text-xs tabular-nums text-muted-foreground">
            {pickedCount} / {ids.length}
          </span>
          <ChevronDown className={cn('ml-auto transition-transform duration-200', isOpen && 'rotate-180')} />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          aria-label={`${group.category.title} ${pickAllLabel}`}
          onClick={() => setMany(ids, !isAllPicked)}
        >
          {pickAllLabel}
        </Button>
      </div>
      {isOpen && (
        <ul
          id={listId}
          className="space-y-1.5 border-t border-border/60 p-2 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-top-1 motion-safe:duration-200"
        >
          {group.questions.map((question) => (
            <CustomSetEditorQuestionRow key={question.id} question={question} />
          ))}
        </ul>
      )}
    </section>
  );
}
