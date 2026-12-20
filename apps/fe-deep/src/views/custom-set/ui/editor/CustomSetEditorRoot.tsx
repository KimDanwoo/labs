'use client';

import type { ReactNode } from 'react';

import { PageContainer } from '@shared/ui/PageContainer';

import { useCustomSetEditor } from '@views/custom-set/model/hooks/useCustomSetEditor';
import { CustomSetEditorContext } from '@views/custom-set/model/store/customSetEditorContext';

interface CustomSetEditorRootProps {
  children: ReactNode;
}

export function CustomSetEditorRoot({ children }: CustomSetEditorRootProps) {
  const editor = useCustomSetEditor();

  return (
    <CustomSetEditorContext.Provider value={editor}>
      <PageContainer width="narrow" enter="fade" className="space-y-6">
        {children}
      </PageContainer>
    </CustomSetEditorContext.Provider>
  );
}
