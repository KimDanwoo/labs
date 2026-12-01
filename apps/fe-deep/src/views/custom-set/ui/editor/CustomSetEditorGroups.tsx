import { useCustomSetEditorContext } from '@views/custom-set/model/hooks/useCustomSetEditorContext';
import { CustomSetEditorGroup } from '@views/custom-set/ui/editor/CustomSetEditorGroup';

export function CustomSetEditorGroups() {
  const { isLoading, groups } = useCustomSetEditorContext();

  if (isLoading) return <p className="text-sm text-muted-foreground">질문을 불러오는 중이에요…</p>;
  if (groups.length === 0)
    return <p className="text-sm text-muted-foreground">찾는 질문이 없어요. 다른 단어로 검색해 보세요.</p>;

  return (
    <div className="space-y-2">
      {groups.map((group) => (
        <CustomSetEditorGroup key={group.category.id} group={group} />
      ))}
    </div>
  );
}
