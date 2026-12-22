// Local review server for the pre-rendered build, including localized HTTP 404s.
import http from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
const review = process.argv.includes('--dg7-review');
const root = resolve(review ? 'verification/local-review' : 'dist'),
  host = '127.0.0.1',
  port = review ? 4175 : 4176;
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.gif': 'image/gif',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.xml': 'application/xml',
};
const server = http.createServer(async (req, res) => {
  try {
    if (!['GET', 'HEAD'].includes(req.method)) {
      res.writeHead(405).end();
      return;
    }
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const privateMedia = review && /^\/dg7-review\/[a-z0-9-]+\.(mp4|webp)$/.test(path);
    const directory = privateMedia ? resolve('verification/dg7-preview/dg7-review') : root;
    let file = privateMedia ? resolve(directory, path.slice('/dg7-review/'.length)) : resolve(root, '.' + path);
    if (file !== directory && !file.startsWith(directory + sep)) {
      res.writeHead(403).end();
      return;
    }
    let status = 200;
    if (!extname(file)) file = resolve(file, 'index.html');
    let info = await stat(file).catch(() => null);
    if (!info?.isFile()) {
      const locale = path.split('/')[1];
      file = resolve(
        root,
        ['pt', 'en', 'es'].includes(locale) ? locale + '/404/index.html' : '404.html',
      );
      status = 404;
      info = await stat(file);
    }
    if (/^\/(pt|en|es)\/404\/?$/.test(path)) status = 404;
    const headers = {
      'Content-Type': types[extname(file)] || 'application/octet-stream',
      'Content-Length': info.size,
      'X-Content-Type-Options': 'nosniff',
    };
    if (extname(file) === '.mp4') {
      headers['Accept-Ranges'] = 'bytes';
      const range = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
      if (range) {
        const start = Number(range[1]),
          end = range[2] ? Math.min(Number(range[2]), info.size - 1) : info.size - 1;
        if (start > end) {
          res.writeHead(416, { 'Content-Range': 'bytes */' + info.size }).end();
          return;
        }
        res.writeHead(206, {
          ...headers,
          'Content-Length': end - start + 1,
          'Content-Range': 'bytes ' + start + '-' + end + '/' + info.size,
        });
        if (req.method === 'HEAD') res.end();
        else createReadStream(file, { start, end }).pipe(res);
        return;
      }
    }
    res.writeHead(status, headers);
    if (req.method === 'HEAD') res.end();
    else createReadStream(file).pipe(res);
  } catch {
    if (!res.headersSent) res.writeHead(400);
    res.end();
  }
});
server.listen(port, host, () =>
  console.log('Portfólio local: http://' + host + ':' + port + '/pt'),
);
