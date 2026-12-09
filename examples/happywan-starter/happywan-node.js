const BASE = 'https://api.muapi.ai/api/v1';
const STATUSES = ['queued', 'pending', 'processing', 'completed', 'failed', 'cancelled'];
const REQUEST_ID = /^[A-Za-z0-9_-]{1,128}$/;
const MOCK_ID = 'mock-happywan-preview';

const fail = (statusCode, error) => ({ statusCode, body: { error } });

// Paste this entire file into a BuildShip Script Node.
export default async function happywan({ action, input, requestId, apiKey, mock = true }) {
  let path;
  let body;
  if (action === 'submit') {
    const prompt = typeof input?.prompt === 'string' ? input.prompt.trim() : '';
    const { duration = 5, resolution = '720p', audio = true } = input ?? {};
    if (!prompt || prompt.length > 2000) return fail(400, 'Enter a prompt of 1–2,000 characters.');
    if (!Number.isInteger(duration) || duration < 2 || duration > 45) {
      return fail(400, 'Choose a whole duration from 2 to 45 seconds.');
    }
    if (!['480p', '720p', '1080p'].includes(resolution) || typeof audio !== 'boolean') {
      return fail(400, 'Choose a supported resolution and a boolean audio setting.');
    }
    path = '/happywan-text-to-video';
    body = JSON.stringify({ prompt, duration, resolution, audio });
  } else if (action === 'poll') {
    if (typeof requestId !== 'string' || !REQUEST_ID.test(requestId)) {
      return fail(400, 'Enter a valid request ID.');
    }
    path = '/predictions/' + requestId + '/result';
  } else {
    return fail(400, 'Choose submit or poll.');
  }

  if (mock === true) {
    if (action === 'submit') {
      return { statusCode: 202, body: { request_id: MOCK_ID, status: 'queued', mock: true } };
    }
    return requestId === MOCK_ID
      ? { statusCode: 200, body: { request_id: MOCK_ID, status: 'completed', outputs: [], mock: true } }
      : fail(404, 'Mock request ID not found.');
  }
  if (mock !== false || typeof apiKey !== 'string' || !apiKey.trim()) {
    return fail(503, 'Configure the MuAPI secret before using live mode.');
  }

  let data;
  try {
    const headers = { 'x-api-key': apiKey };
    if (body) headers['content-type'] = 'application/json';
    const response = await fetch(BASE + path, {
      method: body ? 'POST' : 'GET',
      headers,
      body,
      redirect: 'error',
      signal: AbortSignal.timeout(8000),
    });
    if (response.status === 429) return fail(429, 'MuAPI rate limit reached.');
    if (response.status === 404 && action === 'poll') return fail(404, 'Request ID not found.');
    if (!response.ok) return fail(502, 'MuAPI returned HTTP ' + response.status + '.');
    data = await response.json();
  } catch (error) {
    return fail(error.name === 'TimeoutError' ? 504 : 502, 'MuAPI could not return a response.');
  }

  const id = action === 'submit' ? data?.request_id : requestId;
  if (typeof id !== 'string' || !REQUEST_ID.test(id) || !STATUSES.includes(data?.status)) {
    return fail(502, 'MuAPI returned an unexpected job response.');
  }
  const result = { request_id: id, status: data.status };
  if (action === 'poll' && data.status === 'completed') {
    result.outputs = Array.isArray(data.outputs) ? data.outputs.filter(isHttpsUrl) : [];
    if (!result.outputs.length) return fail(502, 'MuAPI returned no playable HTTPS video URL.');
  }
  return { statusCode: action === 'submit' ? 202 : 200, body: result };
}

function isHttpsUrl(value) {
  if (typeof value !== 'string') return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
}
