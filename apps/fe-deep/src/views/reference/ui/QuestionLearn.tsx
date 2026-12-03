'use client';

import { ChevronDown, GraduationCap } from 'lucide-react';
import { useId, useState } from 'react';

import { useLearnQuestionIds } from '@features/learn-content';
import { Button } from '@shared/ui/Button';

import { QuestionLearnBody } from '@views/reference/ui/QuestionLearnBody';

interface QuestionLearnProps {
  questionId: string;
}

export function QuestionLearn({ questionId }: QuestionLearnProps) {
  const { ids: learnQuestionIds } = useLearnQuestionIds();
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();

  if (!learnQuestionIds.has(questionId)) return null;

  return (
    <div className="mt-4 rounded-lg border border-border/60">
      <Button
        variant="ghost"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen(!isOpen)}
        className="w-full justify-start gap-2"
      >
        <GraduationCap className="h-4 w-4" />
        처음 배우는 사람을 위한 설명
        <ChevronDown
          className={
            isOpen ? 'ml-auto h-4 w-4 rotate-180 transition-transform' : 'ml-auto h-4 w-4 transition-transform'
          }
        />
      </Button>
      {isOpen && (
        <div
          id={panelId}
          className="border-t border-border/60 p-4 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-top-1 motion-safe:duration-200"
        >
          <QuestionLearnBody questionId={questionId} />
        </div>
      )}
    </div>
  );
}
