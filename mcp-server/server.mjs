#!/usr/bin/env node
// Start the UI-Studio MCP server: node mcp-server/server.mjs [--port 8766] [--bind 127.0.0.1]
// Node.js 20 or newer, no dependencies. Put it behind HTTPS (a tunnel or a reverse proxy) for a public host.
//
// Environment (all optional):
//   UI_STUDIO_MCP_ALLOWED_HOSTS     comma list of Host names that may reach /mcp (default: localhost,127.0.0.1)
//   UI_STUDIO_MCP_ALLOWED_ORIGINS   comma list of browser Origins allowed (default: https://chatgpt.com,https://chat.openai.com)
//   UI_STUDIO_MCP_CHALLENGE_FILE    a file holding the plugin directory's domain-verification token (one line)
//   UI_STUDIO_MCP_CHALLENGE         the token itself, if no file is given
// The server writes no request log: tool inputs (colours, DESIGN.md text, source code) are never recorded.
import http from 'node:http';
import fs from 'node:fs';
import { createApp, MAX_BODY_BYTES } from './lib/app.mjs';
import { VERSION, TOOLS } from './lib/tools.mjs';

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
};
const list = (v, d) => (v ?? d).split(',').map((s) => s.trim()).filter(Boolean);

const port = Number(arg('port', process.env.PORT || 8766));
const bind = arg('bind', process.env.BIND || '127.0.0.1');
const challengeFile = process.env.UI_STUDIO_MCP_CHALLENGE_FILE;
const readChallenge = () => {
  if (challengeFile) {
    try {
      return fs.readFileSync(challengeFile, 'utf8').trim();
    } catch {
      return '';
    }
  }
  return (process.env.UI_STUDIO_MCP_CHALLENGE || '').trim();
};

const handle = createApp({
  allowedHosts: list(process.env.UI_STUDIO_MCP_ALLOWED_HOSTS, 'localhost,127.0.0.1').map((h) => h.toLowerCase()),
  allowedOrigins: list(process.env.UI_STUDIO_MCP_ALLOWED_ORIGINS, 'https://chatgpt.com,https://chat.openai.com'),
  challenge: readChallenge,
});

const server = http.createServer((req, res) => {
  const chunks = [];
  let size = 0;
  let over = false;
  req.on('data', (c) => {
    size += c.length;
    if (size > MAX_BODY_BYTES) over = true;
    else chunks.push(c);
  });
  req.on('end', async () => {
    let out;
    if (over) out = { status: 413, headers: { 'content-type': 'text/plain; charset=utf-8' }, body: `request body over ${MAX_BODY_BYTES} bytes` };
    else {
      try {
        out = await handle({ method: req.method, path: req.url, headers: req.headers, body: Buffer.concat(chunks).toString('utf8') });
      } catch {
        out = { status: 500, headers: { 'content-type': 'text/plain; charset=utf-8' }, body: 'internal error' };
      }
    }
    res.writeHead(out.status, { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...out.headers });
    res.end(out.body);
  });
  req.on('error', () => res.destroy());
});
server.requestTimeout = 30_000;
server.headersTimeout = 15_000;
server.listen(port, bind, () => {
  process.stdout.write(`UI-Studio MCP ${VERSION}: ${TOOLS.length} tools on http://${bind}:${port}/mcp (health: /healthz)\n`);
});
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => server.close(() => process.exit(0)));
