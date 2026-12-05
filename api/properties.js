const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', 'data', 'properties.json');

// Pastikan folder data ada
const dataDir = path.dirname(DATA_FILE);
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

// Baca data
function readData() {
  if (!fs.existsSync(DATA_FILE)) return [];
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

// Simpan data
function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method === 'GET') {
    const properties = readData();
    return res.status(200).json(properties);
  }

  if (req.method === 'POST') {
    try {
      const properties = readData();
      const newProp = {
        id: Date.now().toString(),
        ...req.body,
        createdAt: new Date().toISOString()
      };
      properties.unshift(newProp);
      writeData(properties);
      return res.status(201).json(newProp);
    } catch (err) {
      return res.status(500).json({ error: 'Gagal menyimpan data' });
    }
  }

  res.status(405).json({ error: 'Method tidak diizinkan' });
};
  
