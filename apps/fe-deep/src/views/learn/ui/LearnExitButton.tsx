import { X } from 'lucide-react';

import { Button } from '@shared/ui/Button';

import { SESSION_HEADER_ACTION_CLASS } from '@views/learn/config/sessionLayout';

interface LearnExitButtonProps {
  onExit: () => void;
}

export function LearnExitButton({ onExit }: LearnExitButtonProps) {
  return (
    <Button variant="ghost" size="sm" onClick={onExit} className={SESSION_HEADER_ACTION_CLASS}>
      <X className="h-3.5 w-3.5" />
      종료
    </Button>
  );
}
