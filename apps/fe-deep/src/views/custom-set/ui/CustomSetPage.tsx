'use client';

import { useActiveOwner } from '@shared/lib/useActiveOwner';

import { CustomSetEditor } from '@views/custom-set/ui/editor/customSetEditor';

export function CustomSetPage() {
  const ownerId = useActiveOwner();
  return (
    <CustomSetEditor.Root key={ownerId ?? 'guest'}>
      <CustomSetEditor.Header />
      <CustomSetEditor.Name />
      <CustomSetEditor.Search />
      <CustomSetEditor.Groups />
      <CustomSetEditor.Bar />
    </CustomSetEditor.Root>
  );
}
