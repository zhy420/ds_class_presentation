import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(__dirname, 'dist');
const modulesDir = path.join(__dirname, 'modules');
const basePort = Number(process.env.PORT || 3800);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  '.cpp': 'text/plain; charset=utf-8',
  '.c': 'text/plain; charset=utf-8',
  '.h': 'text/plain; charset=utf-8',
  '.py': 'text/plain; charset=utf-8',
};

function getLanIp() {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) return net.address;
    }
  }
  return null;
}

function sendFile(res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer((req, res) => {
  const cleanPath = decodeURIComponent((req.url || '/').split('?')[0]);

  if (cleanPath.startsWith('/modules/')) {
    const rel = cleanPath.slice('/modules/'.length);
    const target = path.resolve(modulesDir, rel);
    if (target.startsWith(modulesDir) && fs.existsSync(target) && fs.statSync(target).isFile()) {
      return sendFile(res, target);
    }
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Module file not found');
  }

  const targetDist = path.resolve(distDir, cleanPath === '/' ? 'index.html' : '.' + cleanPath);
  if (targetDist.startsWith(distDir) && fs.existsSync(targetDist) && fs.statSync(targetDist).isFile()) {
    return sendFile(res, targetDist);
  }

  const fallback = path.join(distDir, 'index.html');
  if (fs.existsSync(fallback)) {
    return sendFile(res, fallback);
  }

  res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Build output not found. Please run `npm run build` first.');
});

function displayWidth(str) {
  let w = 0;
  for (const ch of str) {
    w += /[\u1100-\u115F\u2E80-\uA4CF\uAC00-\uD7A3\uF900-\uFAFF\uFE10-\uFE6F\uFF00-\uFF60\uFFE0-\uFFE6]/.test(ch) ? 2 : 1;
  }
  return w;
}

function boxLine(text, innerWidth = 58) {
  const pad = Math.max(0, innerWidth - displayWidth(text));
  return `  │${text}${' '.repeat(pad)}│`;
}

function listenOnAvailablePort(port) {
  server.once('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      listenOnAvailablePort(port + 1);
    } else {
      console.error(err);
      process.exit(1);
    }
  });

  server.listen(port, '0.0.0.0', () => {
    const lanIp = getLanIp();
    const localUrl = `http://localhost:${port}`;
    const lanUrl = lanIp ? `http://${lanIp}:${port}` : null;
    const hr = '─'.repeat(58);
    console.log('');
    console.log(`  ┌${hr}┐`);
    console.log(boxLine('  DS·Atlas  《数据结构》课堂展示知识图谱平台 已启动'));
    console.log(`  ├${hr}┤`);
    console.log(boxLine(`  Local:    ${localUrl}`));
    if (lanUrl) {
      console.log(boxLine(`  Network:  ${lanUrl}`));
    }
    console.log(boxLine('  Mode:     4 章节 · 15 课堂展示专题（全量已点亮）'));
    console.log(boxLine('  Stop:     按 Ctrl + C 退出本地服务'));
    console.log(`  └${hr}┘`);
    console.log('');
  });
}

listenOnAvailablePort(basePort);
