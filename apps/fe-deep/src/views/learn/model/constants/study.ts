import type { Difficulty } from '@entities/question';

export const PHASE = { setup: 'setup', loading: 'loading', study: 'study', done: 'done' } as const;
export type StudyPhase = keyof typeof PHASE;

export const STUDY_ORDER = { sequential: 'sequential', random: 'random' } as const;
export type StudyOrder = keyof typeof STUDY_ORDER;

export const STUDY_SCOPE = { unknown: 'unknown', all: 'all', custom: 'custom' } as const;
export type StudyScope = keyof typeof STUDY_SCOPE;

export const LEARN_STAGE = {
  guess: 'guess',
  havruta: 'havruta',
  study: 'study',
  check: 'check',
  recall: 'recall',
} as const;
export type LearnStage = keyof typeof LEARN_STAGE;

export const ALL_CATEGORIES = 'all';

export type StudySettings = {
  categorySlug: string;
  scope: StudyScope;
  customSetId: string | null;
  order: StudyOrder;
  difficulties: Difficulty[];
};

export const DEFAULT_SETTINGS: StudySettings = {
  categorySlug: ALL_CATEGORIES,
  scope: STUDY_SCOPE.unknown,
  customSetId: null,
  order: STUDY_ORDER.sequential,
  difficulties: [],
};
