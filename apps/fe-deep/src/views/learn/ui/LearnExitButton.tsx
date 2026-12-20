'use client';

import { X } from 'lucide-react';

import { Button } from '@shared/ui/Button';

import { SESSION_HEADER_ACTION_CLASS } from '@views/learn/config/sessionLayout';
import { useLearnFlowContext } from '@views/learn/model/hooks/useLearnFlowContext';

export function LearnExitButton() {
  const { exitStudy } = useLearnFlowContext();

  return (
    <Button variant="ghost" size="sm" onClick={exitStudy} className={SESSION_HEADER_ACTION_CLASS}>
      <X className="h-3.5 w-3.5" />
      종료
    </Button>
  );
}
