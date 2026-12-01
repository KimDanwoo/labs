'use client';

import { useContext } from 'react';

import type { CustomSetEditorModel } from '@views/custom-set/model/hooks/useCustomSetEditor';
import { CustomSetEditorContext } from '@views/custom-set/model/store/customSetEditorContext';

export function useCustomSetEditorContext(): CustomSetEditorModel {
  const editor = useContext(CustomSetEditorContext);
  if (!editor) throw new Error('CustomSetEditor.Root 안에서만 사용할 수 있습니다');
  return editor;
}
