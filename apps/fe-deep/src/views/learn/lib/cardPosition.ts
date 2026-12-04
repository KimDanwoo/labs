import { CARD_POSITION_PARAM, FLIPPED_PARAM_VALUE } from '@views/learn/config/cardPosition';
import { LEARN_STAGE, type LearnStage } from '@views/learn/model/constants/study';

export interface CardPosition {
  stepIndex: number;
  stage: LearnStage;
  isFlipped: boolean;
}

export interface CardPositionRules {
  stepCount: number;
  hasLearn: boolean;
}

const LEARN_STAGES: readonly string[] = Object.values(LEARN_STAGE);

function isLearnStage(value: string | null): value is LearnStage {
  return value !== null && LEARN_STAGES.includes(value);
}

function canLearnAt(stepIndex: number, hasLearn: boolean): boolean {
  return stepIndex === 0 && hasLearn;
}

export function initialStageAt(stepIndex: number, hasLearn: boolean): LearnStage {
  return canLearnAt(stepIndex, hasLearn) ? LEARN_STAGE.guess : LEARN_STAGE.recall;
}

function readStepIndex(raw: string | null, stepCount: number): number {
  const stepIndex = Number(raw ?? 0);
  const isInRange = Number.isInteger(stepIndex) && stepIndex >= 0 && stepIndex < stepCount;
  return isInRange ? stepIndex : 0;
}

export function parseCardPosition(search: string, { stepCount, hasLearn }: CardPositionRules): CardPosition {
  const params = new URLSearchParams(search);
  const stepIndex = readStepIndex(params.get(CARD_POSITION_PARAM.step), stepCount);
  const rawStage = params.get(CARD_POSITION_PARAM.stage);
  const isAllowedStage = canLearnAt(stepIndex, hasLearn) && isLearnStage(rawStage);
  const stage = isAllowedStage ? rawStage : initialStageAt(stepIndex, hasLearn);
  const isFlipped = params.get(CARD_POSITION_PARAM.flip) === FLIPPED_PARAM_VALUE && stage === LEARN_STAGE.recall;
  return { stepIndex, stage, isFlipped };
}

export function cardPositionSearch({ stepIndex, stage, isFlipped }: CardPosition, hasLearn: boolean): string {
  const params = new URLSearchParams();
  if (stepIndex > 0) params.set(CARD_POSITION_PARAM.step, String(stepIndex));
  if (stage !== initialStageAt(stepIndex, hasLearn)) params.set(CARD_POSITION_PARAM.stage, stage);
  if (isFlipped) params.set(CARD_POSITION_PARAM.flip, FLIPPED_PARAM_VALUE);
  const query = params.toString();
  return query ? `?${query}` : '';
}
