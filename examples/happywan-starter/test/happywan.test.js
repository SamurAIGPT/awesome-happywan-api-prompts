import assert from 'node:assert/strict';
import { test } from 'node:test';
import route from '../api/happywan.js';
import happywan from '../happywan-node.js';

const endpoint = 'https://api.muapi.ai/api/v1';
const local = 'http://localhost/api/happywan';
const requestId = 'job_123-abc';
const playable = 'https://cdn.example.com/example.mp4';
const live = { mock: false, apiKey: 'fixture-key' };
const prompt = 'Morning in a greenhouse';
const post = (value, headers = {}) => new Request(local, {
  method: 'POST',
  body: JSON.stringify(value),
  headers,
});

test('default BuildShip fixture submits and polls without network', async (t) => {
  const fetchMock = t.mock.method(globalThis, 'fetch', () => assert.fail('Unexpected upstream request'));
  const submit = await happywan({ action: 'submit', input: { prompt } });
  assert.equal(submit.statusCode, 202);
  assert.equal(submit.body.status, 'queued');
  const poll = await happywan({ action: 'poll', requestId: submit.body.request_id });
  assert.deepEqual(poll, {
    statusCode: 200,
    body: { request_id: 'mock-happywan-preview', status: 'completed', outputs: [], mock: true },
  });
  assert.equal(fetchMock.mock.callCount(), 0);
});

test('BuildShip submit uses the documented model endpoint, key and payload', async (t) => {
  const fetchMock = t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, endpoint + '/happywan-text-to-video');
    assert.equal(options.method, 'POST');
    assert.deepEqual(options.headers, { 'x-api-key': 'fixture-key', 'content-type': 'application/json' });
    assert.deepEqual(JSON.parse(options.body), { prompt, duration: 45, resolution: '1080p', audio: false });
    return Response.json({ request_id: requestId, status: 'processing', ignored: true });
  });
  assert.deepEqual(await happywan({
    ...live, action: 'submit', input: { prompt: ' ' + prompt, duration: 45, resolution: '1080p', audio: false },
  }), { statusCode: 202, body: { request_id: requestId, status: 'processing' } });
  assert.equal(fetchMock.mock.callCount(), 1);
});

for (const status of ['queued', 'pending', 'processing', 'completed', 'failed', 'cancelled']) {
  test('BuildShip poll handles ' + status, async (t) => {
    t.mock.method(globalThis, 'fetch', async (url, options) => {
      assert.equal(url, endpoint + '/predictions/' + requestId + '/result');
      assert.equal(options.method, 'GET');
      assert.deepEqual(options.headers, { 'x-api-key': 'fixture-key' });
      assert.equal(options.body, undefined);
      return Response.json({ id: requestId, status, outputs: ['javascript:bad', playable] });
    });
    const result = await happywan({ ...live, action: 'poll', requestId });
    const expected = { request_id: requestId, status };
    if (status === 'completed') expected.outputs = [playable];
    assert.deepEqual(result, { statusCode: 200, body: expected });
  });
}

test('invalid params and missing live credentials stop before network', async (t) => {
  t.mock.method(globalThis, 'fetch', () => assert.fail('Unexpected upstream request'));
  for (const input of [{ prompt: '' }, { prompt, duration: 46 }, { prompt, resolution: '4K' }, { prompt, audio: 'false' }]) {
    assert.equal((await happywan({ ...live, action: 'submit', input })).statusCode, 400);
  }
  assert.equal((await happywan({ ...live, action: 'poll', requestId: '../abc' })).statusCode, 400);
  assert.equal((await happywan({ action: 'submit', mock: false, input: { prompt } })).statusCode, 503);
});

test('upstream failures produce bounded, sanitized responses without retrying submits', async (t) => {
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => Response.json({ secret: 'private' }, { status: 429 }));
  const args = { ...live, action: 'submit', input: { prompt } };
  assert.deepEqual(await happywan(args), { statusCode: 429, body: { error: 'MuAPI rate limit reached.' } });
  assert.equal(fetchMock.mock.callCount(), 1);
  fetchMock.mock.mockImplementation(async () => { throw new DOMException('private', 'TimeoutError'); });
  assert.equal((await happywan(args)).statusCode, 504);
  fetchMock.mock.mockImplementation(async () => Response.json({ status: 'unknown' }));
  assert.equal((await happywan(args)).statusCode, 502);
  fetchMock.mock.mockImplementation(async () => Response.json({ status: 'completed', outputs: [] }));
  assert.equal((await happywan({ ...live, action: 'poll', requestId })).statusCode, 502);
});

test('Vercel handler completes a mock submit and a separate poll', async (t) => {
  t.mock.method(globalThis, 'fetch', () => assert.fail('Unexpected upstream request'));
  const submit = await route.fetch(post({ prompt }));
  assert.equal(submit.status, 202);
  assert.equal(submit.headers.get('cache-control'), 'no-store');
  const job = await submit.json();
  const poll = await route.fetch(new Request(local + '?request_id=' + job.request_id));
  assert.equal(poll.status, 200);
  assert.equal((await poll.json()).status, 'completed');
  assert.equal((await route.fetch(new Request(local, { method: 'DELETE' }))).status, 405);
  assert.equal((await route.fetch(new Request(local, { method: 'POST', body: '{' }))).status, 400);
});

test('Vercel live routes require a separate access token', async (t) => {
  const original = process.env;
  process.env = {
    ...original, HAPPYWAN_MODE: 'live',
    MUAPI_API_KEY: 'fixture-key', HAPPYWAN_ACCESS_TOKEN: 'fixture-token-at-least-24',
  };
  t.after(() => { process.env = original; });
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => Response.json({ request_id: requestId, status: 'queued' }));
  assert.equal((await route.fetch(post({ prompt }))).status, 401);
  assert.equal((await route.fetch(new Request(local + '?request_id=' + requestId))).status, 401);
  assert.equal(fetchMock.mock.callCount(), 0);
  const response = await route.fetch(post({ prompt }, { authorization: 'Bearer fixture-token-at-least-24' }));
  assert.equal(response.status, 202);
  assert.equal(fetchMock.mock.callCount(), 1);
  delete process.env.HAPPYWAN_ACCESS_TOKEN;
  assert.equal((await route.fetch(post({ prompt }))).status, 503);
});
