'use client';

import { CustomSetEditor } from '@views/custom-set/ui/editor/customSetEditor';

export function CustomSetPage() {
  return (
    <CustomSetEditor.Root>
      <CustomSetEditor.Header />
      <CustomSetEditor.Name />
      <CustomSetEditor.Search />
      <CustomSetEditor.Groups />
      <CustomSetEditor.Bar />
    </CustomSetEditor.Root>
  );
}
