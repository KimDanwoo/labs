import { loadLearnContent, loadQuestionContent } from '@entities/question/index.server';

import { buildHavrutaSystemPrompt, formatHavrutaTranscript } from '@features/havruta/lib/havrutaPrompt';
import { parseHavrutaRequest } from '@features/havruta/lib/havrutaRequest';
import { isLocalRequest } from '@features/havruta/lib/localRequest';
import { readHavrutaEnv } from '@features/havruta/model/server/havrutaEnv';
import { runClaude } from '@features/havruta/model/server/runClaude';

const NOT_FOUND = () => new Response(null, { status: 404 });

function canServe(request: Request): boolean {
  return readHavrutaEnv().isEnabled && isLocalRequest(request);
}

async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export function handleHavrutaStatus(request: Request): Response {
  if (!canServe(request)) return NOT_FOUND();
  return Response.json({ enabled: true });
}

export async function handleHavrutaReply(request: Request): Promise<Response> {
  if (!canServe(request)) return NOT_FOUND();
  const body = parseHavrutaRequest(await readJson(request));
  if (!body) return Response.json({ error: '요청 형식이 올바르지 않습니다.' }, { status: 400 });

  const [{ questions }, learnById] = await Promise.all([loadQuestionContent(), loadLearnContent()]);
  const question = questions.find((candidate) => candidate.id === body.questionId);
  const learn = learnById[body.questionId];
  const hasMaterial = question !== undefined && learn !== undefined;
  if (!hasMaterial) return Response.json({ error: '학습 카드가 없는 질문입니다.' }, { status: 404 });

  const stream = runClaude({
    claudeBin: readHavrutaEnv().claudeBin,
    systemPrompt: buildHavrutaSystemPrompt(question, learn, body.mode),
    input: formatHavrutaTranscript(body.messages, body.mode),
    signal: request.signal,
  });
  return new Response(stream, {
    headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' },
  });
}
