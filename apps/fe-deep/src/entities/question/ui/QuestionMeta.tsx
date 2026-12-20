import { CheckCircle } from 'lucide-react';

import type { Difficulty } from '@entities/question/model/types/types';
import { DifficultyBadge } from '@entities/question/ui/DifficultyBadge';

interface QuestionMetaProps {
  difficulty: Difficulty;
  subCategory?: string;
  isKnown?: boolean;
}

export function QuestionMeta({ difficulty, subCategory, isKnown }: QuestionMetaProps) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <DifficultyBadge difficulty={difficulty} />
      {subCategory && <span className="text-xs text-muted-foreground">{subCategory}</span>}
      {isKnown && <CheckCircle role="img" aria-label="알았어요" className="h-3.5 w-3.5 text-success" />}
    </div>
  );
}
