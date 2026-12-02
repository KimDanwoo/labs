import { Button } from '@shared/ui/Button';

import { useCustomSetEditorContext } from '@views/custom-set/model/hooks/useCustomSetEditorContext';
import { CustomSetEditorDelete } from '@views/custom-set/ui/editor/CustomSetEditorDelete';

export function CustomSetEditorBar() {
  const { selectedCount, canSave, error, save } = useCustomSetEditorContext();

  return (
    <div className="sticky bottom-[calc(var(--footer-height,0px)+1rem)] z-10 space-y-2 rounded-xl border border-border bg-card p-3 shadow-lg">
      {error && (
        <p role="alert" className="text-sm text-error">
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <span aria-live="polite" className="mr-auto text-sm font-semibold tabular-nums">
          {selectedCount > 0 ? `${selectedCount}개 선택` : '질문을 골라 주세요'}
        </span>
        <CustomSetEditorDelete />
        <Button onClick={save} disabled={!canSave}>
          저장하고 학습하기
        </Button>
      </div>
    </div>
  );
}
