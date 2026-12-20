import { SceneAnnouncer } from '@views/gostop/ui/SceneAnnouncer';
import { SceneBox } from '@views/gostop/ui/SceneBox';
import { SceneControls } from '@views/gostop/ui/SceneControls';
import { SceneHeader } from '@views/gostop/ui/SceneHeader';
import { SceneRoot } from '@views/gostop/ui/SceneRoot';
import { SceneSpeaker } from '@views/gostop/ui/SceneSpeaker';
import { SceneStage } from '@views/gostop/ui/SceneStage';
import { SceneText } from '@views/gostop/ui/SceneText';

export const Scene = {
  Root: SceneRoot,
  Header: SceneHeader,
  Stage: SceneStage,
  Box: SceneBox,
  Speaker: SceneSpeaker,
  Text: SceneText,
  Controls: SceneControls,
  Announcer: SceneAnnouncer,
};
