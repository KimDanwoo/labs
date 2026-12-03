import { StudySessionActions } from '@views/learn/ui/session/StudySessionActions';
import { StudySessionAsk } from '@views/learn/ui/session/StudySessionAsk';
import { StudySessionAskEntry } from '@views/learn/ui/session/StudySessionAskEntry';
import { StudySessionAskExit } from '@views/learn/ui/session/StudySessionAskExit';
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
import { StudySessionSoloStart } from '@views/learn/ui/session/StudySessionSoloStart';
import { StudySessionStudy } from '@views/learn/ui/session/StudySessionStudy';

export const StudySession = {
  Root: StudySessionRoot,
  Header: StudySessionHeader,
  HavrutaExit: StudySessionHavrutaExit,
  AskExit: StudySessionAskExit,
  Card: StudySessionCard,
  Badges: StudySessionBadges,
  Prompt: StudySessionPrompt,
  Learn: StudySessionLearn,
  Hints: StudySessionHints,
  Response: StudySessionResponse,
  KnownCheck: StudySessionKnownCheck,
  Actions: StudySessionActions,
  Study: StudySessionStudy,
  Ask: StudySessionAsk,
  AskEntry: StudySessionAskEntry,
  SoloStart: StudySessionSoloStart,
};
