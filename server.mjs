import http from 'node:http';
import https from 'node:https';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.dirname(fileURLToPath(import.meta.url));
const HOST = '127.0.0.1';
const PORT = Number(process.env.PORT) || 4173;
const MAX_ICS_BYTES = 2 * 1024 * 1024;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

function isAllowedGoogleCalendarUrl(rawUrl) {
  try {
    const u = new URL(rawUrl);
    if (u.protocol !== 'https:') return false;
    return u.hostname === 'calendar.google.com' || u.hostname.endsWith('.google.com');
  } catch {
    return false;
  }
}

function fetchHttpsRaw(targetUrl, allowCheck, redirectsLeft = 3) {
  return new Promise((resolve, reject) => {
    if (!allowCheck(targetUrl)) {
      reject(new Error('URL tujuan tidak diizinkan.'));
      return;
    }

    const req = https.get(targetUrl, { timeout: 8000 }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location && redirectsLeft > 0) {
        const nextUrl = new URL(res.headers.location, targetUrl).toString();
        res.resume();
        fetchHttpsRaw(nextUrl, allowCheck, redirectsLeft - 1).then(resolve, reject);
        return;
      }

      if (res.statusCode !== 200) {
        res.resume();
        reject(new Error(`Server tujuan mengembalikan status ${res.statusCode}`));
        return;
      }

      const chunks = [];
      let total = 0;

      res.on('data', (chunk) => {
        total += chunk.length;
        if (total > MAX_ICS_BYTES) {
          req.destroy(new Error('Ukuran respons melebihi batas 2MB.'));
          return;
        }
        chunks.push(chunk);
      });

      res.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    });

    req.on('timeout', () => req.destroy(new Error('Koneksi timeout.')));
    req.on('error', reject);
  });
}

function isOpenMeteoUrl(rawUrl) {
  try {
    const u = new URL(rawUrl);
    return u.protocol === 'https:' && (u.hostname === 'api.open-meteo.com' || u.hostname === 'geocoding-api.open-meteo.com');
  } catch {
    return false;
  }
}

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url || '/', `http://${HOST}:${PORT}`);

  if (reqUrl.pathname === '/api/gcal') {
    const target = reqUrl.searchParams.get('url') || '';
    try {
      const icsText = await fetchHttpsRaw(target, isAllowedGoogleCalendarUrl);
      res.writeHead(200, {
        'Content-Type': 'text/calendar; charset=utf-8',
        'Cache-Control': 'no-store',
      });
      res.end(icsText);
    } catch (err) {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(err.message);
    }
    return;
  }

  if (reqUrl.pathname === '/api/weather') {
    const city = reqUrl.searchParams.get('city');
    const lat = reqUrl.searchParams.get('lat');
    const lon = reqUrl.searchParams.get('lon');
    try {
      let apiUrl;
      if (city) {
        const u = new URL('https://geocoding-api.open-meteo.com/v1/search');
        u.searchParams.set('name', city);
        u.searchParams.set('count', '1');
        u.searchParams.set('language', 'id');
        u.searchParams.set('format', 'json');
        apiUrl = u.toString();
      } else if (lat && lon) {
        const u = new URL('https://api.open-meteo.com/v1/forecast');
        u.searchParams.set('latitude', lat);
        u.searchParams.set('longitude', lon);
        u.searchParams.set('hourly', 'temperature_2m,weather_code,is_day');
        u.searchParams.set('timezone', 'auto');
        u.searchParams.set('forecast_days', '2');
        apiUrl = u.toString();
      } else {
        throw new Error('Parameter cuaca tidak lengkap.');
      }
      const jsonText = await fetchHttpsRaw(apiUrl, isOpenMeteoUrl);
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      });
      res.end(jsonText);
    } catch (err) {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(err.message);
    }
    return;
  }

  let relPath = reqUrl.pathname === '/' ? 'index.html' : reqUrl.pathname.replace(/^\/+/, '');
  const resolved = path.resolve(ROOT_DIR, relPath);
  if (!resolved.startsWith(ROOT_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  try {
    const data = await fs.readFile(resolved);
    const ext = path.extname(resolved).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(data);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Fazz Deskboard aktif di http://${HOST}:${PORT}`);
});
