import http from 'node:http';
import path from 'node:path';
import { stat, readFile } from 'node:fs/promises';
import service from './service.mjs';

// Static files are part of the build output, next to this file.
const root = path.join(import.meta.dirname, 'public');

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.eot': 'application/vnd.ms-fontobject',
  '.sketch': 'application/octet-stream',
  '.gz': 'application/gzip',
  '.map': 'application/json',
};

function contentType(file) {
  return types[path.extname(file).toLowerCase()] || 'application/octet-stream';
}

async function resolveFile(urlPath) {
  let pathname;
  try {
    pathname = decodeURIComponent(urlPath.split('?')[0]);
  } catch {
    return null;
  }
  if (pathname.endsWith('/')) pathname += 'index.html';
  const file = path.normalize(path.join(root, pathname));
  if (!file.startsWith(root + path.sep) && file !== root) return null;
  try {
    const s = await stat(file);
    if (s.isDirectory()) return resolveFile(urlPath.replace(/\/?$/, '/'));
    if (s.isFile()) return file;
  } catch {
    // fall through to clean-URL guesses
  }
  if (!path.extname(pathname)) {
    for (const guess of [path.join(file, 'index.html'), file + '.html']) {
      try {
        const s = await stat(guess);
        if (s.isFile()) return guess;
      } catch {
        // try the next guess
      }
    }
  }
  return null;
}

async function respond(req, res) {
  const file = await resolveFile(req.url || '/');
  if (!file) {
    const notFound = path.join(root, '404.html');
    let body;
    try {
      body = await readFile(notFound);
    } catch {
      body = '404 Not Found';
    }
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(body);
    return;
  }
  const body = await readFile(file);
  res.writeHead(200, { 'Content-Type': contentType(file) });
  res.end(body);
}

const server = http.createServer((req, res) => {
  respond(req, res).catch(() => {
    res.writeHead(500, { 'Content-Type': 'text/plain' });
    res.end('Internal Server Error');
  });
});

server.listen(service.port(), '0.0.0.0');
