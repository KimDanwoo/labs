'use client';

import { ChevronDown } from 'lucide-react';

import { Button } from '@shared/ui/Button';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@shared/ui/Sheet';

import { CARD_JUMP_SHEET_CLASS } from '@views/learn/config/cardJump';
import { useCardJump } from '@views/learn/model/hooks/useCardJump';
import { CardJumpItem } from '@views/learn/ui/session/jump/CardJumpItem';

interface CardJumpSheetProps {
  label: string;
}

export function CardJumpSheet({ label }: CardJumpSheetProps) {
  const { isOpen, handleOpenChange, rows, handleSelect } = useCardJump();

  return (
    <Sheet open={isOpen} onOpenChange={handleOpenChange}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="-ml-2 h-7 gap-1 px-2 font-normal tabular-nums text-muted-foreground"
        >
          <span className="sr-only">문제 목록 열기, </span>
          {label}
          <ChevronDown className="h-3.5 w-3.5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom" aria-describedby={undefined} className={CARD_JUMP_SHEET_CLASS}>
        <SheetTitle className="px-5 pt-5 pb-3">문제로 이동</SheetTitle>
        <ol className="overflow-y-auto overscroll-contain px-2 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {rows.map((row) => (
            <CardJumpItem key={row.id} row={row} onSelect={handleSelect} />
          ))}
        </ol>
      </SheetContent>
    </Sheet>
  );
}
