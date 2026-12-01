import { Button } from '@shared/ui/Button';

import { STUDY_SCOPE_HINT, STUDY_SCOPE_OPTIONS } from '@views/learn/config/setup';
import { selectedVariant } from '@views/learn/lib/selectedVariant';
import { useStudySetupContext } from '@views/learn/model/hooks/useStudySetupContext';
import { FieldLabel } from '@views/learn/ui/setup/FieldLabel';

export function StudySetupScope() {
  const { settings, changeSettings } = useStudySetupContext();

  return (
    <div>
      <FieldLabel>범위</FieldLabel>
      <div role="group" aria-label="범위" className="grid grid-cols-3 gap-1.5">
        {STUDY_SCOPE_OPTIONS.map(({ value: option, label }) => (
          <Button
            key={option}
            variant={selectedVariant(settings.scope === option)}
            size="sm"
            aria-pressed={settings.scope === option}
            onClick={() => changeSettings({ scope: option })}
            className="px-1.5 text-[13px] transition-all duration-200"
          >
            {label}
          </Button>
        ))}
      </div>
      <p className="mt-1.5 text-xs text-muted-foreground">{STUDY_SCOPE_HINT[settings.scope]}</p>
    </div>
  );
}
