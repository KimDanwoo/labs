export interface CustomSet {
  id: string;
  name: string;
  question_ids: string[];
  updated_at: string;
}

export interface CustomSetDraft {
  id: string | null;
  name: string;
  questionIds: string[];
}
