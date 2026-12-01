import { Button } from '@shared/ui/Button';

import { useCustomSetEditorContext } from '@views/custom-set/model/hooks/useCustomSetEditorContext';

export function CustomSetEditorDelete() {
  const { isEditing, isConfirmingDelete, setIsConfirmingDelete, remove } = useCustomSetEditorContext();

  if (!isEditing) return null;
  if (!isConfirmingDelete) {
    return (
      <Button variant="ghost" onClick={() => setIsConfirmingDelete(true)}>
        삭제
      </Button>
    );
  }

  return (
    <span role="group" aria-label="세트 삭제 확인" className="flex items-center gap-1.5">
      <Button variant="destructive" autoFocus onClick={remove}>
        정말 삭제
      </Button>
      <Button variant="ghost" onClick={() => setIsConfirmingDelete(false)}>
        취소
      </Button>
    </span>
  );
}
