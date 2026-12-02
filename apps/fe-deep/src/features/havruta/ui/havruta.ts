import { HavrutaAgain } from '@features/havruta/ui/HavrutaAgain';
import { HavrutaAnnouncer } from '@features/havruta/ui/HavrutaAnnouncer';
import { HavrutaComposer } from '@features/havruta/ui/HavrutaComposer';
import { HavrutaError } from '@features/havruta/ui/HavrutaError';
import { HavrutaGuide } from '@features/havruta/ui/HavrutaGuide';
import { HavrutaMessages } from '@features/havruta/ui/HavrutaMessages';
import { HavrutaRestart } from '@features/havruta/ui/HavrutaRestart';
import { HavrutaRoot } from '@features/havruta/ui/HavrutaRoot';
import { HavrutaSummary } from '@features/havruta/ui/HavrutaSummary';
import { HavrutaWrapUp } from '@features/havruta/ui/HavrutaWrapUp';

export const Havruta = {
  Root: HavrutaRoot,
  Guide: HavrutaGuide,
  Messages: HavrutaMessages,
  Restart: HavrutaRestart,
  Error: HavrutaError,
  Composer: HavrutaComposer,
  WrapUp: HavrutaWrapUp,
  Again: HavrutaAgain,
  Summary: HavrutaSummary,
  Announcer: HavrutaAnnouncer,
};
