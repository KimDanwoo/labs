import { useState } from 'react';

import type { KnownState } from '@entities/progress';
import type { Difficulty } from '@entities/question';

import { toggledKnownStates } from '@views/learn/lib/toggledKnownStates';
import type { StudySettings } from '@views/learn/model/constants/study';

export function useStudySettingsForm(initialSettings: StudySettings) {
  const [settings, setSettings] = useState(initialSettings);

  const changeSettings = (patch: Partial<StudySettings>) => setSettings({ ...settings, ...patch });

  const toggleDifficulty = (value: Difficulty) => {
    const { difficulties } = settings;
    changeSettings({
      difficulties: difficulties.includes(value)
        ? difficulties.filter((difficulty) => difficulty !== value)
        : [...difficulties, value],
    });
  };

  const toggleKnownState = (value: KnownState) =>
    changeSettings({ knownStates: toggledKnownStates(settings.knownStates, value) });

  return { settings, changeSettings, toggleDifficulty, toggleKnownState };
}
