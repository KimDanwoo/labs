import { SCENE_COPY } from '@views/gostop/config/copy';
import { MOOD } from '@views/gostop/config/rival';
import {
  MAX_SCENE_QUEUE,
  SCENE_AFTER,
  SCENE_ART_IMAGE,
  SCENE_ID,
  SCENE_KEY,
  SCENE_KEYS,
  SCENE_MODE,
  SPEAKER,
} from '@views/gostop/config/scene';
import { SCENE_SCRIPTS } from '@views/gostop/config/sceneScript';
import { RIVAL_NAMES } from '@views/gostop/config/story';
import { beatScenesOf, isReliefScene } from '@views/gostop/lib/sceneBeat';
import { MILESTONE_ORDER, reachedSceneCount } from '@views/gostop/lib/sceneSeen';
import { preparedTable } from '@views/gostop/lib/story';
import type { Wallet } from '@views/gostop/model/types/money';
import type {
  EndingChoice,
  PlayerStep,
  SceneAfter,
  SceneArt,
  SceneId,
  SceneKey,
  SceneLine,
  SceneMode,
  ScenePlayer,
  ScenePortrait,
  SceneScript,
  SceneView,
  Speaker,
} from '@views/gostop/model/types/scene';
import type { RivalId, StoryState } from '@views/gostop/model/types/story';

export function pendingScenesOf(story: StoryState, wallet: Wallet): SceneId[] {
  const prepared = preparedTable(story, wallet).story;
  const [beat] = beatScenesOf(story, prepared, wallet);
  const beatQueue = beat ? [beat] : [];
  const isRelief = beat !== undefined && isReliefScene(beat);
  if (isRelief) return beatQueue;
  const reached = MILESTONE_ORDER.slice(0, reachedSceneCount(prepared.stage, prepared.isFinished));
  const milestones = reached.filter((id) => !story.seen.includes(id));
  return milestones.length > 0 ? milestones.slice(0, MAX_SCENE_QUEUE) : beatQueue;
}

function afterOf(queue: readonly SceneId[], mode: SceneMode): SceneAfter {
  if (mode === SCENE_MODE.REPLAY) return SCENE_AFTER.NONE;
  return queue.includes(SCENE_ID.ENDING) ? SCENE_AFTER.FREE : SCENE_AFTER.DEAL;
}

export function openPlayer(queue: readonly SceneId[], mode: SceneMode): ScenePlayer | null {
  if (queue.length === 0) return null;
  return { queue, line: 0, choice: null, mode, after: afterOf(queue, mode) };
}

export function sceneLinesOf(id: SceneId, choice: EndingChoice | null): readonly SceneLine[] {
  const { lines, choice: branch } = SCENE_SCRIPTS[id];
  const option = branch?.options.find((candidate) => candidate.id === choice);
  if (!option) return lines;
  return [...lines, ...option.lines, ...(branch?.outro ?? [])];
}

function isChoosingOf(player: ScenePlayer): boolean {
  const id = player.queue[0];
  if (!id) return false;
  const script = SCENE_SCRIPTS[id];
  const isUnchosen = script.choice !== undefined && player.choice === null;
  return isUnchosen && player.line === script.lines.length - 1;
}

function finishScene(player: ScenePlayer): PlayerStep {
  const [finished, ...rest] = player.queue;
  const next = rest.length > 0 ? { ...player, queue: rest, line: 0, choice: null } : null;
  return { player: next, finished: finished ?? null };
}

export function advancePlayer(player: ScenePlayer): PlayerStep {
  if (isChoosingOf(player)) return { player, finished: null };
  const id = player.queue[0];
  if (!id) return { player: null, finished: null };
  const hasMore = player.line + 1 < sceneLinesOf(id, player.choice).length;
  return hasMore ? { player: { ...player, line: player.line + 1 }, finished: null } : finishScene(player);
}

export const skipPlayer = (player: ScenePlayer): PlayerStep => finishScene(player);

export function choosePlayer(player: ScenePlayer, choice: EndingChoice): ScenePlayer {
  if (!isChoosingOf(player)) return player;
  return { ...player, choice, line: player.line + 1 };
}

const isRivalSpeaker = (speaker: Speaker): speaker is RivalId => speaker in RIVAL_NAMES;

const SPEAKER_NAME: Record<typeof SPEAKER.NARRATOR | typeof SPEAKER.ME, string> = {
  [SPEAKER.NARRATOR]: '',
  [SPEAKER.ME]: SCENE_COPY.me,
};

export const speakerNameOf = (speaker: Speaker): string =>
  isRivalSpeaker(speaker) ? RIVAL_NAMES[speaker] : SPEAKER_NAME[speaker];

export const spokenOf = (name: string, text: string): string =>
  name ? `${name}${SCENE_COPY.spokenJoin}${text}` : text;

const lastOf = <T>(values: readonly (T | undefined)[]): T | null =>
  values.filter((value): value is T => value !== undefined).at(-1) ?? null;

const allLinesOf = ({ lines, choice }: SceneScript): readonly SceneLine[] => [
  ...lines,
  ...(choice?.options.flatMap((option) => option.lines) ?? []),
  ...(choice?.outro ?? []),
];

export const sceneArtsOf = (script: SceneScript): SceneArt[] => [
  ...new Set(allLinesOf(script).flatMap((line) => (line.art ? [line.art] : []))),
];

function portraitOf(script: SceneScript, shown: readonly SceneLine[]): ScenePortrait | null {
  const rival = lastOf(shown.map((line) => (isRivalSpeaker(line.speaker) ? line.speaker : undefined))) ?? script.rival;
  if (!rival) return null;
  const moods = shown.filter((line) => line.speaker === rival).map((line) => line.mood);
  return { rival, mood: lastOf(moods) ?? MOOD.IDLE };
}

function nextLabelOf(player: ScenePlayer, lineCount: number): string {
  const isLastLine = player.line === lineCount - 1;
  const isLastScene = player.queue.length === 1;
  if (!isLastLine) return SCENE_COPY.next;
  if (!isLastScene) return SCENE_COPY.next;
  const LAST_LABEL: Record<SceneAfter, string> = {
    [SCENE_AFTER.DEAL]: SCENE_COPY.toTable,
    [SCENE_AFTER.FREE]: SCENE_COPY.toFree,
    [SCENE_AFTER.NONE]: SCENE_COPY.close,
  };
  return LAST_LABEL[player.after];
}

function lineViewOf(player: ScenePlayer, id: SceneId): SceneView | null {
  const script = SCENE_SCRIPTS[id];
  const lines = sceneLinesOf(id, player.choice);
  const line = lines[player.line];
  if (!line) return null;
  const shown = lines.slice(0, player.line + 1);
  const art = lastOf(shown.map((item) => item.art));
  const speakerName = speakerNameOf(line.speaker);
  const isChoosing = isChoosingOf(player);
  return {
    id,
    title: script.title,
    lineKey: `${id}-${player.choice ?? ''}-${player.line}`,
    text: line.text,
    speaker: line.speaker,
    speakerName,
    speakerRival: isRivalSpeaker(line.speaker) ? line.speaker : null,
    speakerMood: line.mood ?? MOOD.IDLE,
    spoken: spokenOf(speakerName, line.text),
    arts: sceneArtsOf(script),
    art,
    portrait: art ? null : portraitOf(script, shown),
    options: isChoosing ? (script.choice?.options ?? []) : [],
    isChoosing,
    isReplay: player.mode === SCENE_MODE.REPLAY,
    nextLabel: isChoosing ? SCENE_COPY.next : nextLabelOf(player, lines.length),
  };
}

export function sceneViewOf(player: ScenePlayer | null): SceneView | null {
  if (!player) return null;
  const id = player.queue[0];
  if (!id) return null;
  return lineViewOf(player, id);
}

export function sceneKeyOf(key: string, isControl: boolean): SceneKey | null {
  const action = SCENE_KEYS[key] ?? null;
  const isOwnedByControl = isControl && action === SCENE_KEY.ADVANCE;
  return isOwnedByControl ? null : action;
}

export const sceneArtSrc = (art: SceneArt): string => `${SCENE_ART_IMAGE.folder}${art}${SCENE_ART_IMAGE.extension}`;
