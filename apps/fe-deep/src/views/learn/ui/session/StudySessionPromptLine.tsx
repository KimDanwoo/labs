'use client';

import { ChevronDown } from 'lucide-react';
import { useState } from 'react';

import { cn } from '@shared/lib/cn';
import { useIsTruncated } from '@shared/lib/useIsTruncated';

import { PROMPT_LINE_ICON_CLASS, PROMPT_LINE_TEXT_CLASS } from '@views/learn/config/sessionLayout';

interface StudySessionPromptLineProps {
  prompt: string;
}

export function StudySessionPromptLine({ prompt }: StudySessionPromptLineProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const { measureRef, isTruncated } = useIsTruncated<HTMLSpanElement>();
  const state = isExpanded ? 'expanded' : 'collapsed';
  const canToggle = isExpanded || isTruncated;

  const promptText = (
    <span
      key={prompt}
      ref={measureRef}
      className={cn('min-w-0 flex-1 text-base font-bold leading-snug', PROMPT_LINE_TEXT_CLASS[state])}
    >
      {prompt}
    </span>
  );

  if (!canToggle) return <div className="flex shrink-0">{promptText}</div>;

  return (
    <div className="shrink-0">
      <button
        type="button"
        aria-expanded={isExpanded}
        onClick={() => setIsExpanded((value) => !value)}
        className="flex w-full items-start gap-1.5 rounded-md text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        {promptText}
        <ChevronDown
          aria-hidden
          className={cn(
            'mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none',
            PROMPT_LINE_ICON_CLASS[state],
          )}
        />
      </button>
    </div>
  );
}
