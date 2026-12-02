import { loadLearnContent, loadQuestionContent } from '@entities/question/index.server';
import { readLocalAiEnv, runClaude } from '@shared/lib/local-ai-server';
import { isLocalRequest } from '@shared/lib/localRequest';

import { buildAskAiSystemPrompt, formatAskAiTranscript } from '@features/ask-ai/lib/askAiPrompt';
import { parseAskAiRequest } from '@features/ask-ai/lib/askAiRequest';

const NOT_FOUND = () => new Response(null, { status: 404 });

function canServe(request: Request): boolean {
  return readLocalAiEnv().isEnabled && isLocalRequest(request);
}

async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export function handleAskAiStatus(request: Request): Response {
  if (!canServe(request)) return NOT_FOUND();
  return Response.json({ enabled: true });
}

export async function handleAskAiReply(request: Request): Promise<Response> {
  if (!canServe(request)) return NOT_FOUND();
  const body = parseAskAiRequest(await readJson(request));
  if (!body) return Response.json({ error: '요청 형식이 올바르지 않습니다.' }, { status: 400 });

  const [{ questions }, learnById] = await Promise.all([loadQuestionContent(), loadLearnContent()]);
  const question = questions.find((candidate) => candidate.id === body.questionId);
  if (!question) return Response.json({ error: '없는 질문입니다.' }, { status: 404 });

  const stream = runClaude({
    claudeBin: readLocalAiEnv().claudeBin,
    systemPrompt: buildAskAiSystemPrompt(question, learnById[body.questionId], body.mode),
    input: formatAskAiTranscript(body.messages),
    signal: request.signal,
  });
  return new Response(stream, {
    headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' },
  });
}
