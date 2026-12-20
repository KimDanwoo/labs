'use client';

import { Bookmark, BookmarkCheck, Check } from 'lucide-react';

import { Button } from '@shared/ui/Button';

import { useQuestionActions } from '@views/reference/model/hooks/useQuestionActions';

interface QuestionActionsProps {
  questionId: string;
}

export function QuestionActions({ questionId }: QuestionActionsProps) {
  const { isBookmarked, isKnown, handleBookmarkToggle, handleKnownToggle } = useQuestionActions(questionId);

  return (
    <div className="flex items-center gap-2 mt-4 pt-4 border-t border-border/50">
      <Button variant="ghost" size="sm" onClick={handleBookmarkToggle} className="gap-2 transition-colors duration-200">
        {isBookmarked ? <BookmarkCheck className="h-4 w-4 text-highlight" /> : <Bookmark className="h-4 w-4" />}
        {isBookmarked ? '북마크됨' : '북마크'}
      </Button>
      <Button
        variant={isKnown ? 'secondary' : 'ghost'}
        size="sm"
        aria-pressed={isKnown}
        onClick={handleKnownToggle}
        className="gap-2 transition-colors duration-200"
      >
        <Check className={isKnown ? 'h-4 w-4 text-success' : 'h-4 w-4'} />
        알았어요
      </Button>
    </div>
  );
}
