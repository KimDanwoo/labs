import { getAllCategories, getAllQuestions, type Category, type Question } from '@entities/question';

export interface EditorContent {
  categories: Category[];
  questions: Question[];
}

export async function loadEditorContent(): Promise<EditorContent> {
  const [categories, questions] = await Promise.all([getAllCategories(), getAllQuestions()]);
  return { categories, questions };
}
