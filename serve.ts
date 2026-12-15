// Local static server for game/ (Node 22, standard library only): `node serve.ts` serves the
// playable files on http://localhost:8080. It only reads inside game/, sends the MIME types the
// browser needs for the game's own files, and never touches the network.

import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const gameRoot = resolve(fileURLToPath(new URL('./game', import.meta.url)));

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.wav': 'audio/wav',
  '.txt': 'text/plain; charset=utf-8',
};

/** Read --port from the command line, falling back to 8080. */
function readPort(): number {
  const args = process.argv.slice(2);
  const index = args.indexOf('--port');
  const value = index === -1 ? 8080 : Number(args[index + 1]);
  return Number.isInteger(value) && value > 0 && value < 65536 ? value : 8080;
}

/** Resolve a URL pathname to a file inside game/, refusing anything that escapes the folder. */
function resolveFile(pathname: string): string | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  const relative = decoded.endsWith('/') ? `${decoded}index.html` : decoded;
  const file = resolve(join(gameRoot, normalize(relative)));
  if (file !== gameRoot && !file.startsWith(gameRoot + sep)) return null;
  try {
    return statSync(file).isFile() ? file : null;
  } catch {
    return null;
  }
}

const server = createServer((request, response) => {
  const url = new URL(request.url ?? '/', 'http://localhost');
  const file = resolveFile(url.pathname);
  if (file === null) {
    response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('not found');
    return;
  }
  const size = statSync(file).size;
  const type = MIME[extname(file).toLowerCase()] ?? 'application/octet-stream';
  response.writeHead(200, {
    'content-type': type,
    'content-length': size,
    'cache-control': 'no-store',
  });
  if (request.method === 'HEAD') {
    response.end();
    return;
  }
  createReadStream(file).pipe(response);
});

const port = readPort();
server.listen(port, '127.0.0.1', () => {
  console.log(`Lumen is playable at http://localhost:${port}`);
});
