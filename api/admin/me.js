const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'sinergiland_secret_key_2026';

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method === 'GET') {
    try {
      const authHeader = req.headers.authorization || '';
      const token = authHeader.startsWith('Bearer ') 
        ? authHeader.slice(7) 
        : null;

      if (!token) {
        return res.status(401).json({ success: false, error: 'Token tidak ditemukan' });
      }

      const decoded = jwt.verify(token, JWT_SECRET);
      return res.status(200).json({ 
        success: true, 
        user: { username: decoded.username, role: decoded.role }
      });
    } catch (err) {
      return res.status(401).json({ success: false, error: 'Token tidak valid atau sudah kadaluarsa' });
    }
  }

  res.status(405).json({ error: 'Method tidak diizinkan' });
};
