import { StudySessionActions } from '@views/learn/ui/session/StudySessionActions';
import { StudySessionBadges } from '@views/learn/ui/session/StudySessionBadges';
import { StudySessionCard } from '@views/learn/ui/session/StudySessionCard';
import { StudySessionHavrutaExit } from '@views/learn/ui/session/StudySessionHavrutaExit';
import { StudySessionHeader } from '@views/learn/ui/session/StudySessionHeader';
import { StudySessionHints } from '@views/learn/ui/session/StudySessionHints';
import { StudySessionKnownCheck } from '@views/learn/ui/session/StudySessionKnownCheck';
import { StudySessionLearn } from '@views/learn/ui/session/StudySessionLearn';
import { StudySessionPrompt } from '@views/learn/ui/session/StudySessionPrompt';
import { StudySessionResponse } from '@views/learn/ui/session/StudySessionResponse';
import { StudySessionRoot } from '@views/learn/ui/session/StudySessionRoot';

export const StudySession = {
  Root: StudySessionRoot,
  Header: StudySessionHeader,
  HavrutaExit: StudySessionHavrutaExit,
  Card: StudySessionCard,
  Badges: StudySessionBadges,
  Prompt: StudySessionPrompt,
  Learn: StudySessionLearn,
  Hints: StudySessionHints,
  Response: StudySessionResponse,
  KnownCheck: StudySessionKnownCheck,
  Actions: StudySessionActions,
};
