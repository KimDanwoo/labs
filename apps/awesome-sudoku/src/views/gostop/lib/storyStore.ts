import { STORAGE_KEY } from '@views/gostop/config/storage';
import { readStored } from '@views/gostop/lib/storage';
import { parseStory } from '@views/gostop/lib/story';
import type { StoryState } from '@views/gostop/model/types/story';

export const readStory = (): StoryState => parseStory(readStored(STORAGE_KEY.STORY));
