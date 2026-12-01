import test from 'node:test';
import assert from 'node:assert/strict';
import { createLocalAiBridge } from '../local-ai-bridge.mjs';

const token = 'a'.repeat(48);
function harness(options = {}) {
  const bridge = createLocalAiBridge({ token, timeoutMs: 25, ...options });
  let handler;
  bridge.register({ post(path, fn) { if (path === '/api/internal/local-ai/poll') handler = fn; } });
  assert.equal(typeof handler, 'function');
  function poll(body = {}, authorization = 'Bearer ' + token) {
    let output;
    handler({ body, headers: { authorization } }, {
      set() {}, sendStatus(status) { output = { status }; return output; },
      json(data) { output = data; return data; },
    });
    return output;
  }
  return { bridge, poll };
}
test('disabled and unauthorized workers cannot receive jobs', async () => {
  const { bridge, poll } = harness({ token: '' });
  assert.equal(poll().status, 404);
  assert.equal(await bridge.choose('What is included?', ['one','two']), null);
  const active = harness();
  assert.equal(active.poll({}, 'Bearer invalid').status, 401);
  assert.equal(await active.bridge.choose('What is included?', ['one','two']), null);
});
test('online worker selects only a valid candidate and cannot double-claim', async () => {
  const { bridge, poll } = harness();
  assert.deepEqual(poll(), { job: null });
  const result = bridge.choose('What is included?', ['one','two']);
  const { job } = poll();
  assert.deepEqual(job.candidates, ['one','two']);
  assert.deepEqual(poll(), { job: null });
  poll({ id: job.id, index: 1 });
  assert.equal(await result, 1);
});
test('offline, busy, timeout and invalid index fall back', async () => {
  let clock = 0;
  const { bridge, poll } = harness({ now: () => clock });
  poll();
  clock = 5000;
  assert.equal(await bridge.choose('What is included?', ['one','two']), null);
  poll();
  const first = bridge.choose('What is included?', ['one','two']);
  assert.equal(await bridge.choose('Another question?', ['one','two']), null);
  assert.equal(await first, null);
  const second = bridge.choose('What is included?', ['one','two']);
  const { job } = poll();
  poll({ id: job.id, index: 999 });
  assert.equal(await second, null);
});
test('possible identifiers are rejected before creating a job', async () => {
  const { bridge, poll } = harness();
  poll();
  assert.equal(await bridge.choose('My email is a@example.com', ['one','two']), null);
  assert.equal(await bridge.choose('My order is 123456', ['one','two']), null);
  assert.deepEqual(poll(), { job: null });
});
