import { KNOWN_STATE, type KnownState } from '@entities/progress';
import type { Difficulty } from '@entities/question';

export const PHASE = { setup: 'setup', loading: 'loading', study: 'study', done: 'done' } as const;
export type StudyPhase = keyof typeof PHASE;

export const STUDY_ORDER = { sequential: 'sequential', random: 'random' } as const;
export type StudyOrder = keyof typeof STUDY_ORDER;

export const STUDY_SCOPE = { state: 'state', custom: 'custom' } as const;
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
  knownStates: KnownState[];
  customSetId: string | null;
  order: StudyOrder;
  difficulties: Difficulty[];
};

export const DEFAULT_SETTINGS: StudySettings = {
  categorySlug: ALL_CATEGORIES,
  scope: STUDY_SCOPE.state,
  knownStates: [KNOWN_STATE.unseen, KNOWN_STATE.unknown, KNOWN_STATE.recheck],
  customSetId: null,
  order: STUDY_ORDER.sequential,
  difficulties: [],
};
