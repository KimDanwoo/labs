import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

import { LEARN_PATH } from '@entities/custom-set';
import { Button } from '@shared/ui/Button';
import { PageTitle } from '@shared/ui/PageTitle';

import { useCustomSetEditorContext } from '@views/custom-set/model/hooks/useCustomSetEditorContext';

export function CustomSetEditorHeader() {
  const { isEditing } = useCustomSetEditorContext();

  return (
    <header className="space-y-2">
      <Button variant="ghost" size="sm" asChild className="-ml-2 gap-1.5">
        <Link href={LEARN_PATH}>
          <ArrowLeft />
          학습으로
        </Link>
      </Button>
      <PageTitle>{isEditing ? '세트 편집' : '새 세트 만들기'}</PageTitle>
      <p className="text-muted-foreground">
        공부할 질문만 골라 이름을 붙여 두면, 학습에서 그 질문만 이어서 풀 수 있어요.
      </p>
    </header>
  );
}
