import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';

import { HAVRUTA_MODEL, HAVRUTA_TIMEOUT_MS } from '@features/havruta/config/havruta';
import { isErrorResult, readTextDelta, splitLines } from '@features/havruta/lib/claudeStream';

interface RunClaudeOptions {
  claudeBin: string;
  systemPrompt: string;
  input: string;
  signal: AbortSignal;
}

const FAILURE_TEXT = '\n\n(짝이 답하지 못했어요. 잠시 뒤 다시 보내 주세요.)';

function claudeArgs(systemPrompt: string): string[] {
  return [
    '-p',
    '--model',
    HAVRUTA_MODEL,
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
    signal: AbortSignal.any([signal, AbortSignal.timeout(HAVRUTA_TIMEOUT_MS)]),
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
