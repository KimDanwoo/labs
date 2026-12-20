import { KNOWN_STATE } from '@entities/progress';
import { DIFFICULTY_VALUES, type Question } from '@entities/question';
import { z } from 'zod';

import { STUDY_ORDER, STUDY_SCOPE, type StudySettings } from '@views/learn/model/constants/study';

const LEARN_PROGRESS_VERSION = 1;

const studySettingsSchema = z.object({
  categorySlug: z.string(),
  scope: z.enum([STUDY_SCOPE.state, STUDY_SCOPE.custom]),
  knownStates: z.array(z.enum(Object.values(KNOWN_STATE))),
  customSetId: z.string().nullable(),
  order: z.enum([STUDY_ORDER.sequential, STUDY_ORDER.random]),
  difficulties: z.array(z.enum(DIFFICULTY_VALUES)),
});

const learnProgressSchema = z.object({
  version: z.literal(LEARN_PROGRESS_VERSION),
  settings: studySettingsSchema,
  questionIds: z.array(z.string()).min(1),
  currentIndex: z.number().int().min(0),
});

export type LearnProgress = z.infer<typeof learnProgressSchema>;

export interface RestoredStudy {
  settings: StudySettings;
  questions: Question[];
  currentIndex: number;
}

export function toLearnProgress(
  settings: StudySettings,
  questions: readonly Question[],
  currentIndex: number,
): LearnProgress {
  return {
    version: LEARN_PROGRESS_VERSION,
    settings,
    questionIds: questions.map((question) => question.id),
    currentIndex,
  };
}

export function parseLearnProgress(raw: string | null): LearnProgress | null {
  if (!raw) return null;
  try {
    const parsed = learnProgressSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

function restoredIndex(progress: LearnProgress, questions: readonly Question[]): number {
  const currentId = progress.questionIds[progress.currentIndex];
  const foundIndex = questions.findIndex((question) => question.id === currentId);
  const hasCurrent = foundIndex >= 0;
  if (hasCurrent) return foundIndex;
  return Math.min(progress.currentIndex, questions.length - 1);
}

export function restoreStudy(progress: LearnProgress, available: readonly Question[]): RestoredStudy | null {
  const byId = new Map(available.map((question) => [question.id, question]));
  const questions = progress.questionIds.flatMap((id) => byId.get(id) ?? []);
  const hasQuestions = questions.length > 0;
  if (!hasQuestions) return null;
  return { settings: progress.settings, questions, currentIndex: restoredIndex(progress, questions) };
}
