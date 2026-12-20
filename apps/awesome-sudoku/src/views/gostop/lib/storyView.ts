import { PERCENT } from '@views/gostop/config/ai';
import { GOSTOP_COPY, LEVEL_LABEL, OUTCOME_TITLE, STORY_COPY } from '@views/gostop/config/copy';
import { SIDE } from '@views/gostop/config/game';
import { JOSA } from '@views/gostop/config/josa';
import { RIVAL_NAMES, STAGES } from '@views/gostop/config/story';
import { withJosa } from '@views/gostop/lib/josa';
import { formatMoney } from '@views/gostop/lib/moneyView';
import { stageOf } from '@views/gostop/lib/story';
import { outcomeOf } from '@views/gostop/lib/view';
import type { RivalCopy } from '@views/gostop/model/types/copy';
import type { GameResult } from '@views/gostop/model/types/gostop';
import type {
  PreparedTable,
  RivalId,
  Stage,
  StageClear,
  StoryState,
  TableSetup,
} from '@views/gostop/model/types/story';
import type { LadderStat, Rung, RungState, StageMark } from '@views/gostop/model/types/storyView';

const rungStateOf = (index: number, current: number): RungState => {
  if (index < current) return 'passed';
  return index === current ? 'current' : 'locked';
};

const currentRungOf = (story: StoryState): number => (story.isFinished ? STAGES.length : story.stage);

export function ladderOf(story: StoryState): Rung[] {
  const current = currentRungOf(story);
  return STAGES.map((stage, index) => ({
    rival: stage.rival,
    name: RIVAL_NAMES[stage.rival],
    lines: RIVAL_NAMES[stage.rival].split(' '),
    state: rungStateOf(index, current),
  }));
}

export const ladderProgress = (story: StoryState): string =>
  `${(Math.min(currentRungOf(story), STAGES.length - 1) / (STAGES.length - 1)) * PERCENT}%`;

export const stageMarkOf = (setup: TableSetup): StageMark | null =>
  setup.stage === null ? null : { current: setup.stage + 1, total: STAGES.length };

export const stageMarkText = (mark: StageMark): string => `${mark.current}${STORY_COPY.stageJoin}${mark.total}`;

export const stageMarkSpoken = (mark: StageMark): string =>
  `${STORY_COPY.title} ${mark.total}${STORY_COPY.markOf} ${mark.current}${STORY_COPY.markNth}`;

export function isFreshStage({ story, wallet }: PreparedTable): boolean {
  const stage = stageOf(story);
  if (!stage) return false;
  const isSeeded = story.seeded === story.stage;
  return isSeeded && wallet.money[SIDE.COMPUTER] === stage.money;
}

export function introLine(setup: TableSetup): string {
  const prefix = setup.stage === 0 ? STORY_COPY.firstPrefix : STORY_COPY.nextPrefix;
  const name = withJosa(RIVAL_NAMES[setup.rival], JOSA.COPULA);
  return `${prefix} ${name}. ${STORY_COPY.stakePrefix} ${formatMoney(setup.stake)}.`;
}

export const stakeLine = (stake: number): string => `${STORY_COPY.stakePrefix} ${formatMoney(stake)}`;

export const stageOfRival = (rival: RivalId): Stage | null => STAGES.find((stage) => stage.rival === rival) ?? null;

export function replayLabelOf(stageClear: StageClear | null): string {
  if (!stageClear) return GOSTOP_COPY.playAgain;
  return stageClear.next === null ? STORY_COPY.freePlay : STORY_COPY.nextRival;
}

export function resultTitleOf(result: GameResult | null, stageClear: StageClear | null, rival: RivalCopy): string {
  if (!stageClear) return OUTCOME_TITLE[outcomeOf(result)];
  return stageClear.next === null ? STORY_COPY.finishTitle : rival.clearTitle;
}

export const ladderStatsOf = (setup: TableSetup, rivalMoney: number): LadderStat[] => [
  { label: STORY_COPY.level, value: LEVEL_LABEL[setup.level] },
  { label: STORY_COPY.stakePrefix, value: formatMoney(setup.stake) },
  { label: STORY_COPY.money, value: formatMoney(rivalMoney) },
];
