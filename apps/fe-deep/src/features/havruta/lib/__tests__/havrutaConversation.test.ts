import { HAVRUTA_MAX_MESSAGES } from '@features/havruta/config/havruta';
import { hasLearnerMessage, isConversationFull, lastPartnerText } from '@features/havruta/lib/havrutaConversation';
import type { HavrutaMessage } from '@features/havruta/model/types/havruta';
import { streamingMessageIndex } from '@shared/lib/chatMessages';
import assert from 'node:assert/strict';
import { test } from 'node:test';

const partner: HavrutaMessage = { role: 'partner', text: '설명해 볼래?' };
const learner: HavrutaMessage = { role: 'learner', text: '이벤트 루프는…' };

test('the typing mark follows the last partner message only while chat streams', () => {
  assert.equal(streamingMessageIndex([partner], true), 0);
  assert.equal(streamingMessageIndex([partner, learner], true), -1);
  assert.equal(streamingMessageIndex([partner], false), -1);
});

test('learner messages are detected', () => {
  assert.equal(hasLearnerMessage([partner]), false);
  assert.equal(hasLearnerMessage([partner, learner]), true);
});

test('the conversation is full when the next exchange would exceed the server limit', () => {
  const almostFull = Array.from({ length: HAVRUTA_MAX_MESSAGES - 1 }, () => partner);
  assert.equal(isConversationFull(almostFull), true);
  assert.equal(isConversationFull(almostFull.slice(0, -1)), false);
});

test('the last partner text is read from the end', () => {
  assert.equal(lastPartnerText([partner, learner, { role: 'partner', text: '왜?' }]), '왜?');
  assert.equal(lastPartnerText([]), '');
});
