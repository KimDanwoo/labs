import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';

import { LOCAL_AI_MODEL, LOCAL_AI_TIMEOUT_MS } from '@shared/config/localAi';
import { isErrorResult, readTextDelta, splitLines } from '@shared/lib/claudeStream';

interface RunClaudeOptions {
  claudeBin: string;
  systemPrompt: string;
  input: string;
  signal: AbortSignal;
}

const FAILURE_TEXT = '\n\n(답을 받지 못했어요. 잠시 뒤 다시 보내 주세요.)';

function claudeArgs(systemPrompt: string): string[] {
  return [
    '-p',
    '--model',
    LOCAL_AI_MODEL,
    '--tools',
    '',
    '--setting-sources',
    '',
    '--strict-mcp-config',
    '--no-session-persistence',
    '--system-prompt',
    systemPrompt,
    '--output-format',
    'stream-json',
    '--verbose',
    '--include-partial-messages',
  ];
}

export function runClaude({ claudeBin, systemPrompt, input, signal }: RunClaudeOptions): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  const child = spawn(claudeBin, claudeArgs(systemPrompt), {
    cwd: tmpdir(),
    stdio: ['pipe', 'pipe', 'ignore'],
    signal: AbortSignal.any([signal, AbortSignal.timeout(LOCAL_AI_TIMEOUT_MS)]),
  });
  child.stdin.end(input);

  return new ReadableStream<Uint8Array>({
    start(controller) {
      let buffer = '';
      let hasFailed = false;
      const handleLine = (line: string) => {
        const text = readTextDelta(line);
        if (text) controller.enqueue(encoder.encode(text));
        if (isErrorResult(line)) hasFailed = true;
      };
      child.stdout.setEncoding('utf8');
      child.stdout.on('data', (chunk: string) => {
        const { lines, rest } = splitLines(buffer + chunk);
        buffer = rest;
        lines.forEach(handleLine);
      });
      child.on('error', () => {
        hasFailed = true;
      });
      child.on('close', (code) => {
        handleLine(buffer);
        const hasBrokenRun = hasFailed || code !== 0;
        const shouldReportFailure = hasBrokenRun && !signal.aborted;
        if (shouldReportFailure) controller.enqueue(encoder.encode(FAILURE_TEXT));
        controller.close();
      });
    },
    cancel() {
      child.kill();
    },
  });
}
