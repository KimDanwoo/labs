import { loadLearnContent } from '@entities/question/index.server';

export const dynamic = 'force-static';
export const dynamicParams = false;

interface LearnRouteContext {
  params: Promise<{ questionId: string }>;
}

export async function generateStaticParams() {
  return Object.keys(await loadLearnContent()).map((questionId) => ({ questionId }));
}

export async function GET(_request: Request, { params }: LearnRouteContext) {
  const { questionId } = await params;
  const learn = (await loadLearnContent())[questionId];
  if (!learn) return Response.json({ error: '배우기 콘텐츠가 없는 질문입니다.' }, { status: 404 });
  return Response.json(learn);
}
