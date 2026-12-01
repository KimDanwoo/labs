import { ArrowDownAZ, Layers, Shuffle, Target, type LucideIcon } from 'lucide-react';

import { STUDY_ORDER, STUDY_SCOPE, type StudyOrder, type StudyScope } from '@views/learn/model/constants/study';

interface StudyOption<T extends string> {
  value: T;
  label: string;
  Icon: LucideIcon;
}

export const STUDY_ORDER_OPTIONS: readonly StudyOption<StudyOrder>[] = [
  { value: STUDY_ORDER.sequential, label: '순서대로', Icon: ArrowDownAZ },
  { value: STUDY_ORDER.random, label: '무작위', Icon: Shuffle },
];

export const STUDY_SCOPE_OPTIONS: readonly StudyOption<StudyScope>[] = [
  { value: STUDY_SCOPE.unknown, label: '모르는 것만', Icon: Target },
  { value: STUDY_SCOPE.all, label: '전체', Icon: Layers },
];
