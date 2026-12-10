import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clampPage, scoreQuiz } from './student-quiz';

test('quiz scores count correct answers rather than attempted answers', () => {
  assert.deepEqual(scoreQuiz({ 'robot-tcp': 'Tool Center Point', 'cobot-safety': 'wrong', 'amr-navigation': 'An autonomous mobile robot' }), { score: 2, total: 3 });
  assert.deepEqual(scoreQuiz({}), { score: 0, total: 3 });
});
test('restored reading progress stays inside the material', () => {
  assert.equal(clampPage(12, 249), 12);
  assert.equal(clampPage(300, 249), 248);
  assert.equal(clampPage(-1, 249), 0);
  assert.equal(clampPage(12, 0), 0);
});
