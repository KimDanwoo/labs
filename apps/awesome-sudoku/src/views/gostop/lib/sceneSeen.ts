import { SCENE_BEAT, SCENE_ID } from '@views/gostop/config/scene';
import { RIVAL_ID, STAGES } from '@views/gostop/config/story';
import type { SceneBeat, SceneId } from '@views/gostop/model/types/scene';
import type { RivalId, StoryState } from '@views/gostop/model/types/story';

export const enterSceneOf = (rival: RivalId): SceneId => `enter-${rival}`;

export const exitSceneOf = (rival: RivalId): SceneId => (rival === RIVAL_ID.ROBOT ? SCENE_ID.ENDING : `exit-${rival}`);

export const beatSceneOf = (beat: SceneBeat, rival: RivalId): SceneId => `${beat}-${rival}`;

const actScenesOf = (rival: RivalId): SceneId[] => [
  enterSceneOf(rival),
  beatSceneOf(SCENE_BEAT.FIRST, rival),
  beatSceneOf(SCENE_BEAT.HALF, rival),
  beatSceneOf(SCENE_BEAT.RELIEF, rival),
  exitSceneOf(rival),
];

export const SCENE_ORDER: readonly SceneId[] = [
  SCENE_ID.PROLOGUE,
  ...STAGES.flatMap(({ rival }) => actScenesOf(rival)),
];

export const MILESTONE_ORDER: readonly SceneId[] = [
  SCENE_ID.PROLOGUE,
  ...STAGES.flatMap(({ rival }) => [enterSceneOf(rival), exitSceneOf(rival)]),
];

const SCENE_IDS: ReadonlySet<unknown> = new Set(SCENE_ORDER);

export const isSceneId = (value: unknown): value is SceneId => SCENE_IDS.has(value);

export function reachedSceneCount(stage: number, isFinished: boolean): number {
  if (isFinished) return MILESTONE_ORDER.length;
  const rival = STAGES[stage]?.rival;
  if (!rival) return 0;
  return MILESTONE_ORDER.indexOf(enterSceneOf(rival)) + 1;
}

export function seenBeforeEntrance(stage: number, isFinished: boolean): SceneId[] {
  const reached = reachedSceneCount(stage, isFinished);
  return MILESTONE_ORDER.slice(0, isFinished ? reached : Math.max(reached - 1, 0));
}

export function parseSeen(raw: unknown, stage: number, isFinished: boolean): readonly SceneId[] {
  if (!Array.isArray(raw)) return seenBeforeEntrance(stage, isFinished);
  const stored = new Set(raw.filter(isSceneId));
  return SCENE_ORDER.filter((id) => stored.has(id));
}

export function withSeenScene(story: StoryState, id: SceneId): StoryState {
  if (story.seen.includes(id)) return story;
  const seen = new Set([...story.seen, id]);
  return { ...story, seen: SCENE_ORDER.filter((scene) => seen.has(scene)) };
}

const PASSED_BEATS: readonly SceneBeat[] = [SCENE_BEAT.FIRST, SCENE_BEAT.HALF];

const passedBeatsOf = (seen: readonly SceneId[]): SceneId[] =>
  STAGES.filter(({ rival }) => seen.includes(exitSceneOf(rival))).flatMap(({ rival }) =>
    PASSED_BEATS.map((beat) => beatSceneOf(beat, rival)),
  );

export function replayScenesOf(story: StoryState): SceneId[] {
  const replayable = new Set([...story.seen, ...passedBeatsOf(story.seen)]);
  return SCENE_ORDER.filter((id) => replayable.has(id));
}
