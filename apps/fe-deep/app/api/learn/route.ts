import { loadLearnContent } from '@entities/question/index.server';

export const dynamic = 'force-static';

export async function GET() {
  return Response.json({ question_ids: Object.keys(await loadLearnContent()) });
}
