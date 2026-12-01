import { Button } from '@shared/ui/Button';

import { STUDY_SCOPE_OPTIONS } from '@views/learn/config/setup';
import { selectedVariant } from '@views/learn/lib/selectedVariant';
import { useStudySetupContext } from '@views/learn/model/hooks/useStudySetupContext';
import { FieldLabel } from '@views/learn/ui/setup/FieldLabel';

export function StudySetupScope() {
  const { settings, changeSettings } = useStudySetupContext();

  return (
    <div>
      <FieldLabel>범위</FieldLabel>
      <div role="group" aria-label="범위" className="grid grid-cols-2 gap-1.5">
        {STUDY_SCOPE_OPTIONS.map(({ value: option, label, Icon }) => (
          <Button
            key={option}
            variant={selectedVariant(settings.scope === option)}
            size="sm"
            aria-pressed={settings.scope === option}
            onClick={() => changeSettings({ scope: option })}
            className="gap-1.5 transition-all duration-200"
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </Button>
        ))}
      </div>
      <p className="mt-1.5 text-xs text-muted-foreground">
        모르는 것만: 아직 체크하지 않은 질문과 다시 확인할 때가 된 질문만 나와요.
      </p>
    </div>
  );
}
