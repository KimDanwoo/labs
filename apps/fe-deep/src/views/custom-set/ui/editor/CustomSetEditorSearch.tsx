import { Search } from 'lucide-react';

import { Input } from '@shared/ui/Input';

import { QUESTION_SEARCH_INPUT_ID } from '@views/custom-set/config/editor';
import { useCustomSetEditorContext } from '@views/custom-set/model/hooks/useCustomSetEditorContext';

export function CustomSetEditorSearch() {
  const { query, setQuery } = useCustomSetEditorContext();

  return (
    <div className="space-y-2">
      <label htmlFor={QUESTION_SEARCH_INPUT_ID} className="block text-sm font-semibold">
        질문 고르기
      </label>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          id={QUESTION_SEARCH_INPUT_ID}
          type="search"
          value={query}
          placeholder="질문이나 태그로 찾기 (예: TCP, 캐시)"
          onChange={(event) => setQuery(event.target.value)}
          className="pl-9"
        />
      </div>
    </div>
  );
}
