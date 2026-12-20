import { Plus } from 'lucide-react';
import Link from 'next/link';

import { CUSTOM_SET_EDITOR_PATH, useCustomSets } from '@entities/custom-set';
import { Button } from '@shared/ui/Button';

import { MISSING_CUSTOM_SET_NOTICE } from '@views/learn/config/setup';
import { selectedCustomSetId } from '@views/learn/lib/selectedCustomSetId';
import { STUDY_SCOPE } from '@views/learn/model/constants/study';
import { useStudySetupContext } from '@views/learn/model/hooks/useStudySetupContext';
import { CustomSetOption } from '@views/learn/ui/setup/CustomSetOption';
import { FieldLabel } from '@views/learn/ui/setup/FieldLabel';

export function StudySetupCustomSets() {
  const { settings, changeSettings } = useStudySetupContext();
  const sets = useCustomSets();
  const selectedId = selectedCustomSetId(sets, settings.customSetId);
  const isRequestedSetMissing = settings.customSetId !== null && selectedId !== settings.customSetId;
  const shouldShowMissingNotice = isRequestedSetMissing && sets.length > 0;

  if (settings.scope !== STUDY_SCOPE.custom) return null;

  return (
    <div>
      <FieldLabel>내 세트</FieldLabel>
      {shouldShowMissingNotice && (
        <p role="status" className="mb-2 text-sm text-muted-foreground">
          {MISSING_CUSTOM_SET_NOTICE}
        </p>
      )}
      {sets.length === 0 ? (
        <p className="mb-2 text-sm text-muted-foreground">
          아직 만든 세트가 없어요. 공부할 질문을 골라 세트를 만들어 보세요.
        </p>
      ) : (
        <ul aria-label="내 세트" className="mb-2 space-y-1.5">
          {sets.map((set) => (
            <CustomSetOption
              key={set.id}
              set={set}
              isSelected={set.id === selectedId}
              onSelect={() => changeSettings({ customSetId: set.id })}
            />
          ))}
        </ul>
      )}
      <Button variant="outline" size="sm" asChild className="w-full gap-1.5">
        <Link href={CUSTOM_SET_EDITOR_PATH}>
          <Plus />새 세트 만들기
        </Link>
      </Button>
    </div>
  );
}
