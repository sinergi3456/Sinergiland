const fs = require('fs');
const path = require('path');

// Lokasi file sesi
const SESSIONS_FILE = path.join(__dirname, '..', 'server', 'db', 'sessions.json');

// Baca data sesi
function readSessions() {
  try {
    if (!fs.existsSync(SESSIONS_FILE)) return {};
    return JSON.parse(fs.readFileSync(SESSIONS_FILE, 'utf8'));
  } catch (error) {
    return {};
  }
}

// Kirim respons JSON
function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*'
  });
  res.end(JSON.stringify(data));
}

// Ambil token dari request
function getToken(req) {
  // Cek dari header Authorization: Bearer <token>
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7);
  }

  // Cek dari cookie
  const cookieHeader = req.headers.cookie || '';
  const match = cookieHeader.match(/(?:^|; )\s*admin_token=([^;]+)/);
  return match ? match[1] : null;
}

// Handler utama
module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const token = getToken(req);
  const sessions = readSessions();
  const session = sessions[token];

  // Cek sesi ada dan belum kedaluwarsa
  if (!session || session.expiresAt < Date.now()) {
    // Hapus sesi yang sudah kedaluwarsa
    if (token) {
      delete sessions[token];
      fs.writeFileSync(SESSIONS_FILE, JSON.stringify(sessions, null, 2), 'utf8');
    }
    sendJson(res, 200, { loggedIn: false, user: null });
    return;
  }

  sendJson(res, 200, { loggedIn: true, user: session.user });
};
