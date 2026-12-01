import { ArrowDownAZ, Shuffle, type LucideIcon } from 'lucide-react';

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
  { value: STUDY_SCOPE.unknown, label: '모르는 것만' },
  { value: STUDY_SCOPE.all, label: '전체' },
  { value: STUDY_SCOPE.custom, label: '직접 고르기' },
];

export const STUDY_EMPTY_MESSAGE: Record<StudyScope, string> = {
  unknown: '조건에 맞는 문제가 없습니다. 모두 알았다면 범위를 전체로 바꿔 보세요.',
  all: '조건에 맞는 문제가 없습니다. 카테고리나 난이도를 바꿔 보세요.',
  custom: '학습할 세트가 없어요. 위에서 새 세트를 먼저 만들어 보세요.',
};

export const MISSING_CUSTOM_SET_NOTICE = '찾는 세트가 없어 가장 최근 세트를 골라 뒀어요.';

export const STUDY_SCOPE_HINT: Record<StudyScope, string> = {
  unknown: '아직 체크하지 않은 질문과 다시 확인할 때가 된 질문만 나와요.',
  all: '고른 카테고리와 난이도의 질문이 모두 나와요.',
  custom: '직접 골라 저장한 세트의 질문만 나와요.',
};
