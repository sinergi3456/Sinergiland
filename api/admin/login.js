const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// Konfigurasi
const SESSIONS_FILE = path.join(__dirname, '..', 'server', 'db', 'sessions.json');
const ADMIN_USER = 'sinergi3456';
const ADMIN_PASS = 'Clo55ing';

// Baca data sesi
function readSessions() {
  try {
    if (!fs.existsSync(SESSIONS_FILE)) return {};
    return JSON.parse(fs.readFileSync(SESSIONS_FILE, 'utf8'));
  } catch (error) {
    return {};
  }
}

// Simpan data sesi
function writeSessions(sessions) {
  const folder = path.dirname(SESSIONS_FILE);
  if (!fs.existsSync(folder)) {
    fs.mkdirSync(folder, { recursive: true });
  }
  fs.writeFileSync(SESSIONS_FILE, JSON.stringify(sessions, null, 2), 'utf8');
}

// Kirim respons JSON
function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*'
  });
  res.end(JSON.stringify(data));
}

// Parse body request
function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (error) {
        reject(error);
      }
    });
    req.on('error', reject);
  });
}

// Handler utama
module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  try {
    const body = await parseBody(req);

    if (body.username === ADMIN_USER && body.password === ADMIN_PASS) {
      const token = crypto.randomBytes(32).toString('hex');
      const sessions = readSessions();
      
      sessions[token] = {
        user: ADMIN_USER,
        expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000
      };
      
      writeSessions(sessions);
      
      res.setHeader('Set-Cookie', 
        `admin_token=${token}; Path=/; HttpOnly; Max-Age=${7 * 24 * 60 * 60}; SameSite=Lax`
      );
      
      sendJson(res, 200, {
        ok: true,
        token,
        message: 'Login berhasil'
      });
    } else {
      sendJson(res, 401, {
        ok: false,
        message: 'Username atau password salah'
      });
    }
  } catch (error) {
    sendJson(res, 400, {
      ok: false,
      message: 'Invalid JSON'
    });
  }
};
                    
