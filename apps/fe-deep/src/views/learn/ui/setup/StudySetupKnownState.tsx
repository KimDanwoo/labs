import { Button } from '@shared/ui/Button';

import { KNOWN_STATE_OPTIONS } from '@views/learn/config/setup';
import { selectedVariant } from '@views/learn/lib/selectedVariant';
import { STUDY_SCOPE } from '@views/learn/model/constants/study';
import { useStudySetupContext } from '@views/learn/model/hooks/useStudySetupContext';
import { FieldLabel } from '@views/learn/ui/setup/FieldLabel';

export function StudySetupKnownState() {
  const { settings, toggleKnownState } = useStudySetupContext();

  if (settings.scope !== STUDY_SCOPE.state) return null;

  return (
    <div>
      <FieldLabel>상태</FieldLabel>
      <div role="group" aria-label="상태" className="grid grid-cols-4 gap-1.5">
        {KNOWN_STATE_OPTIONS.map(({ value: state, label }) => (
          <Button
            key={state}
            variant={selectedVariant(settings.knownStates.includes(state))}
            size="sm"
            aria-pressed={settings.knownStates.includes(state)}
            onClick={() => toggleKnownState(state)}
            className="px-1.5 text-[13px] transition-all duration-200"
          >
            {label}
          </Button>
        ))}
      </div>
    </div>
  );
}
