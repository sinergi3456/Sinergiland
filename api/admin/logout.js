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
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // Hapus token sesi jika ada
  const token = getToken(req);
  if (token) {
    const sessions = readSessions();
    delete sessions[token];
    writeSessions(sessions);
  }

  // Hapus cookie di browser
  res.setHeader('Set-Cookie', 'admin_token=; Path=/; Max-Age=0');
  
  sendJson(res, 200, {
    ok: true,
    message: 'Logout berhasil'
  });
};
                   
