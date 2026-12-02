'use client';

import type { Question } from '@entities/question';
import { useKeepOpenedItemInPlace } from '@shared/lib/useKeepOpenedItemInPlace';
import { Accordion } from '@shared/ui/Accordion';

import { QuestionAccordionItem } from '@views/reference/ui/QuestionAccordionItem';

interface QuestionAccordionProps {
  questions: Question[];
  startIndex?: number;
}

export function QuestionAccordion({ questions, startIndex = 0 }: QuestionAccordionProps) {
  const { rootRef, handleValueChange } = useKeepOpenedItemInPlace();

  return (
    <Accordion ref={rootRef} type="single" collapsible onValueChange={handleValueChange} className="space-y-2.5">
      {questions.map((question, index) => (
        <QuestionAccordionItem key={question.id} question={question} number={startIndex + index + 1} />
      ))}
    </Accordion>
  );
}
