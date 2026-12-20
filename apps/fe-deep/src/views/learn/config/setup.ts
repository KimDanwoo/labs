import { ArrowDownAZ, Shuffle, type LucideIcon } from 'lucide-react';

import { KNOWN_STATE, type KnownState } from '@entities/progress';

import { STUDY_ORDER, STUDY_SCOPE, type StudyOrder, type StudyScope } from '@views/learn/model/constants/study';

interface StudyOption<T extends string> {
  value: T;
  label: string;
}

interface StudyIconOption<T extends string> extends StudyOption<T> {
  Icon: LucideIcon;
}

export const STUDY_ORDER_OPTIONS: readonly StudyIconOption<StudyOrder>[] = [
  { value: STUDY_ORDER.sequential, label: '순서대로', Icon: ArrowDownAZ },
  { value: STUDY_ORDER.random, label: '무작위', Icon: Shuffle },
];

export const STUDY_SCOPE_OPTIONS: readonly StudyOption<StudyScope>[] = [
  { value: STUDY_SCOPE.state, label: '상태로 고르기' },
  { value: STUDY_SCOPE.custom, label: '직접 고르기' },
];

export const KNOWN_STATE_OPTIONS: readonly StudyOption<KnownState>[] = [
  { value: KNOWN_STATE.unseen, label: '새 문제' },
  { value: KNOWN_STATE.unknown, label: '모름' },
  { value: KNOWN_STATE.recheck, label: '재확인' },
  { value: KNOWN_STATE.known, label: '알았어요' },
];

export const STUDY_EMPTY_MESSAGE: Record<StudyScope, string> = {
  state: '조건에 맞는 문제가 없습니다. 상태·카테고리·난이도를 바꿔 보세요.',
  custom: '학습할 세트가 없어요. 위에서 새 세트를 먼저 만들어 보세요.',
};

export const MISSING_CUSTOM_SET_NOTICE = '찾는 세트가 없어 가장 최근 세트를 골라 뒀어요.';

export const STUDY_SCOPE_HINT: Record<StudyScope, string> = {
  state: '고른 상태의 질문만 나와요. 재확인은 알았어요 뒤 다시 볼 때가 된 질문이에요.',
  custom: '직접 골라 저장한 세트의 질문만 나와요.',
};
