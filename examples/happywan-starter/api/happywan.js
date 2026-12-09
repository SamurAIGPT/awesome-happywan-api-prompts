import { createHash, timingSafeEqual } from 'node:crypto';
import happywan from '../happywan-node.js';

const digest = (value) => createHash('sha256').update(value).digest();
const json = (body, status, headers = {}) => Response.json(body, {
  status,
  headers: { 'cache-control': 'no-store', ...headers },
});

export default {
  async fetch(request) {
    if (!['GET', 'POST'].includes(request.method)) {
      return json({ error: 'Use GET or POST.' }, 405, { allow: 'GET, POST' });
    }

    const mode = process.env.HAPPYWAN_MODE || 'mock';
    const apiKey = process.env.MUAPI_API_KEY;
    if (mode === 'live') {
      const token = process.env.HAPPYWAN_ACCESS_TOKEN;
      if (!apiKey || !token || token.length < 24) return json({ error: 'Live mode is not configured.' }, 503);
      if (!timingSafeEqual(digest(request.headers.get('authorization') || ''), digest('Bearer ' + token))) {
        return json({ error: 'Enter the starter access token.' }, 401);
      }
    } else if (mode !== 'mock') {
      return json({ error: 'Use either mock or live mode.' }, 503);
    }

    let args;
    if (request.method === 'POST') {
      try {
        args = { action: 'submit', input: await request.json() };
      } catch {
        return json({ error: 'Send a JSON request body.' }, 400);
      }
    } else {
      args = { action: 'poll', requestId: new URL(request.url).searchParams.get('request_id') };
    }

    const { body, statusCode } = await happywan({ ...args, apiKey, mock: mode === 'mock' });
    return json(body, statusCode);
  },
};
