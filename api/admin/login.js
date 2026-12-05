const jwt = require('jsonwebtoken');

// Ganti dengan kata sandi yang kuat di produksi
const JWT_SECRET = process.env.JWT_SECRET || 'sinergiland_secret_key_2026';
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method === 'POST') {
    try {
      const { username, password } = req.body;
      
      if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
        const token = jwt.sign(
          { username, role: 'admin' },
          JWT_SECRET,
          { expiresIn: '24h' }
        );
        return res.status(200).json({ success: true, token });
      }
      
      return res.status(401).json({ success: false, error: 'Username atau password salah' });
    } catch (err) {
      return res.status(500).json({ success: false, error: 'Terjadi kesalahan server' });
    }
  }

  res.status(405).json({ error: 'Method tidak diizinkan' });
};
