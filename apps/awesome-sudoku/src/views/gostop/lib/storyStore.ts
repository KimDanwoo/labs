import { STORAGE_KEY } from '@views/gostop/config/storage';
import { withSeenScene } from '@views/gostop/lib/sceneSeen';
import { readStored, writeStored } from '@views/gostop/lib/storage';
import { parseStory } from '@views/gostop/lib/story';
import type { SceneId } from '@views/gostop/model/types/scene';
import type { StoryState } from '@views/gostop/model/types/story';

export const readStory = (): StoryState => parseStory(readStored(STORAGE_KEY.STORY));

export function saveSeenScene(id: SceneId): void {
  const fresh = readStory();
  const next = withSeenScene(fresh, id);
  if (next !== fresh) writeStored(STORAGE_KEY.STORY, next);
}
