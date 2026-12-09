import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { Readable } from 'node:stream';
import handler from './api/happywan.js';

const staticFiles = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/style.css', ['style.css', 'text/css; charset=utf-8']],
]);

const server = createServer(async (incoming, outgoing) => {
  try {
    const url = new URL(incoming.url, 'http://127.0.0.1');
    if (url.pathname === '/api/happywan') {
      const request = new Request(url, {
        method: incoming.method,
        headers: incoming.headers,
        ...(incoming.method === 'POST' ? { body: Readable.toWeb(incoming), duplex: 'half' } : {}),
      });
      const response = await handler.fetch(request);
      outgoing.writeHead(response.status, Object.fromEntries(response.headers));
      outgoing.end(Buffer.from(await response.arrayBuffer()));
      return;
    }
    const file = incoming.method === 'GET' && staticFiles.get(url.pathname);
    if (file) {
      const [name, type] = file;
      const content = await readFile(new URL('./public/' + name, import.meta.url));
      outgoing.writeHead(200, { 'content-type': type });
      outgoing.end(content);
      return;
    }
    outgoing.writeHead(404).end('Not found');
  } catch {
    outgoing.writeHead(500).end('Local server error');
  }
});
server.listen(Number(process.env.PORT || 3000), '127.0.0.1', () => {
  console.log('HappyWan starter at http://127.0.0.1:' + server.address().port);
});
