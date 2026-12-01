import { Pencil } from 'lucide-react';
import Link from 'next/link';

import { customSetEditHref, type CustomSet } from '@entities/custom-set';
import { Button } from '@shared/ui/Button';

import { selectedVariant } from '@views/learn/lib/selectedVariant';

interface CustomSetOptionProps {
  set: CustomSet;
  isSelected: boolean;
  onSelect: () => void;
}

export function CustomSetOption({ set, isSelected, onSelect }: CustomSetOptionProps) {
  return (
    <li className="flex items-center gap-1.5">
      <Button
        variant={selectedVariant(isSelected)}
        size="sm"
        aria-pressed={isSelected}
        onClick={onSelect}
        className="flex-1 justify-between gap-2 transition-all duration-200"
      >
        <span className="truncate">{set.name}</span>
        <span className="text-xs tabular-nums opacity-80">{set.question_ids.length}문항</span>
      </Button>
      <Button variant="ghost" size="icon-sm" asChild>
        <Link href={customSetEditHref(set.id)} aria-label={`${set.name} 편집`}>
          <Pencil />
        </Link>
      </Button>
    </li>
  );
}
