import type {
  ENDING_CHOICE,
  SCENE_AFTER,
  SCENE_ART,
  SCENE_BEAT,
  SCENE_ID,
  SCENE_KEY,
  SCENE_MODE,
  SPEAKER,
} from '@views/gostop/config/scene';
import type { RIVAL_ID } from '@views/gostop/config/story';
import type { Mood } from '@views/gostop/model/types/rival';
import type { RivalId } from '@views/gostop/model/types/story';

type ExitRival = Exclude<RivalId, typeof RIVAL_ID.ROBOT>;

export type SceneBeat = (typeof SCENE_BEAT)[keyof typeof SCENE_BEAT];
export type SceneId =
  (typeof SCENE_ID)[keyof typeof SCENE_ID] | `enter-${RivalId}` | `${SceneBeat}-${RivalId}` | `exit-${ExitRival}`;
export type ActSceneId<R extends RivalId> = Extract<SceneId, `${string}-${R}`>;
export type SceneArt = (typeof SCENE_ART)[keyof typeof SCENE_ART];
export type Speaker = (typeof SPEAKER)[keyof typeof SPEAKER] | RivalId;
export type EndingChoice = (typeof ENDING_CHOICE)[keyof typeof ENDING_CHOICE];
export type SceneMode = (typeof SCENE_MODE)[keyof typeof SCENE_MODE];
export type SceneAfter = (typeof SCENE_AFTER)[keyof typeof SCENE_AFTER];
export type SceneKey = (typeof SCENE_KEY)[keyof typeof SCENE_KEY];

export interface SceneLine {
  speaker: Speaker;
  text: string;
  art?: SceneArt;
  mood?: Mood;
}

export interface ChoiceOption {
  id: EndingChoice;
  label: string;
  lines: readonly SceneLine[];
}

export interface SceneChoice {
  options: readonly ChoiceOption[];
  outro: readonly SceneLine[];
}

export interface SceneScript {
  title: string;
  rival: RivalId | null;
  lines: readonly SceneLine[];
  choice?: SceneChoice;
}

export interface ScenePlayer {
  queue: readonly SceneId[];
  line: number;
  choice: EndingChoice | null;
  mode: SceneMode;
  after: SceneAfter;
}

export interface PlayerStep {
  player: ScenePlayer | null;
  finished: SceneId | null;
}

export interface ScenePortrait {
  rival: RivalId;
  mood: Mood;
}

export interface SceneView {
  id: SceneId;
  title: string;
  lineKey: string;
  text: string;
  speaker: Speaker;
  speakerName: string;
  speakerRival: RivalId | null;
  speakerMood: Mood;
  spoken: string;
  arts: readonly SceneArt[];
  art: SceneArt | null;
  portrait: ScenePortrait | null;
  options: readonly ChoiceOption[];
  isChoosing: boolean;
  isReplay: boolean;
  nextLabel: string;
}
