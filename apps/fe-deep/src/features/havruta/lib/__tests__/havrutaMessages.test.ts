import { appendPartnerText, withoutEmptyMessages } from '@features/havruta/lib/havrutaMessages';
import { formatHavrutaTranscript } from '@features/havruta/lib/havrutaPrompt';
import assert from 'node:assert/strict';
import test from 'node:test';

test('streams partner text into one partner message', () => {
  const started = appendPartnerText([{ role: 'learner', text: '시작' }], '왜');
  const continued = appendPartnerText(started, ' 그럴까요?');
  assert.deepEqual(continued, [
    { role: 'learner', text: '시작' },
    { role: 'partner', text: '왜 그럴까요?' },
  ]);
});

test('drops empty messages before sending', () => {
  assert.deepEqual(
    withoutEmptyMessages([
      { role: 'partner', text: ' ' },
      { role: 'learner', text: 'a' },
    ]),
    [{ role: 'learner', text: 'a' }],
  );
});

test('formats the transcript with speaker labels and the next instruction', () => {
  const transcript = formatHavrutaTranscript(
    [
      { role: 'partner', text: '설명해 볼래요?' },
      { role: 'learner', text: '네' },
    ],
    'wrap-up',
  );
  assert.match(transcript, /짝: 설명해 볼래요\?\n\n나: 네/);
  assert.match(transcript, /평가해 마무리/);
  assert.match(formatHavrutaTranscript([], 'chat'), /첫 질문/);
});
