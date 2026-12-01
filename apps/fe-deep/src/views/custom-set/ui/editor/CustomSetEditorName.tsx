import { CUSTOM_SET_NAME_MAX_LENGTH } from '@entities/custom-set';
import { Input } from '@shared/ui/Input';

import { SET_NAME_INPUT_ID } from '@views/custom-set/config/editor';
import { useCustomSetEditorContext } from '@views/custom-set/model/hooks/useCustomSetEditorContext';

export function CustomSetEditorName() {
  const { name, setName } = useCustomSetEditorContext();

  return (
    <div className="space-y-2">
      <label htmlFor={SET_NAME_INPUT_ID} className="block text-sm font-semibold">
        세트 이름
      </label>
      <Input
        id={SET_NAME_INPUT_ID}
        value={name}
        maxLength={CUSTOM_SET_NAME_MAX_LENGTH}
        placeholder="예: 면접 전날 복습"
        onChange={(event) => setName(event.target.value)}
      />
    </div>
  );
}
