const PROPERTIES = [
  {
    id: 1,
    title: "Rumah Mewah 2 Lantai di Pondok Indah",
    type: "Rumah",
    transaction: "Jual",
    price: "Rp2.800.000.000",
    location: "Pondok Indah, Jakarta Selatan",
    address: "Jl. Pondok Indah Raya, Pondok Indah, Jakarta Selatan",
    lat: -6.2935,
    lng: 106.7756,
    bedrooms: 4,
    bathrooms: 3,
    carports: 2,
    land_size: "240 m2",
    building_size: "180 m2",
    certificate: "SHM",
    image: "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800&q=80",
    description: "Rumah mewah 2 lantai dengan desain modern, lokasi strategis di pusat Kota Jakarta Selatan. Dekat dengan pusat perbelanjaan, sekolah, dan rumah sakit. Dilengkapi kolam renang, taman, dan sistem keamanan 24 jam.",
    features: ["Kolam renang", "Taman", "Keamanan 24 jam", "Garasi 2 mobil", "Dapur luas"],
    agent_name: "Budi Santoso",
    agent_phone: "081234567890",
    agent_agency: "Properti Jaya Realty",
    agent_image: "https://i.pravatar.cc/150?u=budi"
  },
  {
    id: 2,
    title: "Apartemen 2 Kamar di Sudirman",
    type: "Apartemen",
    transaction: "Sewa",
    price: "Rp8.500.000 / bln",
    location: "Sudirman, Jakarta Pusat",
    address: "Jl. Jend. Sudirman, Jakarta Pusat",
    lat: -6.2088,
    lng: 106.8106,
    bedrooms: 2,
    bathrooms: 2,
    carports: 1,
    land_size: "-",
    building_size: "65 m2",
    certificate: "SHM",
    image: "https://images.unsplash.com/photo-1502672260266-1c1ef1d39b68?w=800&q=80",
    description: "Apartemen strategis di area Sudirman, Jakarta Pusat. Dekat dengan MRT, kantor, dan pusat perbelanjaan. Fully furnished dengan view kota yang indah.",
    features: ["Fully furnished", "View kota", "Fitness center", "Lift", "Parkir"],
    agent_name: "Siti Rahayu",
    agent_phone: "081322334455",
    agent_agency: "Urban Living Properties",
    agent_image: "https://i.pravatar.cc/150?u=siti"
  },
  {
    id: 3,
    title: "Kos Strategis Kampus UI Depok",
    type: "Kos",
    transaction: "Sewa",
    price: "Rp2.000.000 / bln",
    location: "Depok, Jawa Barat",
    address: "Jl. Margonda Raya, Depok",
    lat: -6.3758,
    lng: 106.8229,
    bedrooms: 1,
    bathrooms: 1,
    carports: 0,
    land_size: "-",
    building_size: "18 m2",
    certificate: "-",
    image: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80",
    description: "Kos nyaman strategis di dekat Kampus UI Depok. Dilengkapi AC, WiFi, dapur bersama, dan kamar mandi dalam. Cocok untuk mahasiswa.",
    features: ["AC", "WiFi", "Dapur bersama", "Kamar mandi dalam", "Dekat kampus"],
    agent_name: "Ahmad Hidayat",
    agent_phone: "081577889900",
    agent_agency: "Kos Murah Depok",
    agent_image: "https://i.pravatar.cc/150?u=ahmad"
  },
  {
    id: 4,
    title: "Rumah Sederhana di Bekasi Timur",
    type: "Rumah",
    transaction: "Jual",
    price: "Rp650.000.000",
    location: "Bekasi Timur, Jawa Barat",
    address: "Jl. Perumnas, Bekasi Timur",
    lat: -6.2348,
    lng: 107.0106,
    bedrooms: 3,
    bathrooms: 2,
    carports: 1,
    land_size: "100 m2",
    building_size: "80 m2",
    certificate: "SHM",
    image: "https://images.unsplash.com/photo-1570129477364-4b85b961836a?w=800&q=80",
    description: "Rumah sederhana nyaman di lokasi strategis Bekasi Timur. Dekat dengan pusat kota, sekolah, dan pasar. Cocok untuk keluarga kecil.",
    features: ["Taman kecil", "Parkir 1 mobil", "Dekat pasar", "Air pam"],
    agent_name: "Dewi Lestari",
    agent_phone: "082111223344",
    agent_agency: "Bekasi Properti",
    agent_image: "https://i.pravatar.cc/150?u=dewi"
  },
  {
    id: 5,
    title: "Apartemen 3 Kamar di SCBD",
    type: "Apartemen",
    transaction: "Jual",
    price: "Rp1.850.000.000",
    location: "SCBD, Jakarta Selatan",
    address: "Jl. Jend. Sudirman Kav 52-53, SCBD",
    lat: -6.2234,
    lng: 106.8059,
    bedrooms: 3,
    bathrooms: 3,
    carports: 2,
    land_size: "-",
    building_size: "120 m2",
    certificate: "SHM",
    image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80",
    description: "Apartemen mewah 3 kamar di SCBD Jakarta Selatan. View kota spektakuler, dilengkapi fasilitas lengkap: kolam renang, gym, dan minimarket.",
    features: ["View kota", "Kolam renang infinity", "Gym", "Minimarket", "Keamanan 24 jam"],
    agent_name: "Rina Wulandari",
    agent_phone: "081299887766",
    agent_agency: "SCBD Realty",
    agent_image: "https://i.pravatar.cc/150?u=rina"
  },
  {
    id: 6,
    title: "Tanah Strategis di Cibubur",
    type: "Tanah",
    transaction: "Jual",
    price: "Rp450.000.000",
    location: "Cibubur, Jawa Barat",
    address: "Jl. Transyogi, Cibubur",
    lat: -6.3625,
    lng: 106.9103,
    bedrooms: 0,
    bathrooms: 0,
    carports: 0,
    land_size: "200 m2",
    building_size: "-",
    certificate: "SHM",
    image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&q=80",
    description: "Tanah strategis di Cibubur dengan lokasi nyaman. Cocok untuk investasi atau membangun rumah impianmu. Akses jalan raya mudah.",
    features: ["Akses jalan raya", "Listrik", "Air", "Dekat perumahan"],
    agent_name: "Joko Prasetyo",
    agent_phone: "081344556677",
    agent_agency: "Cibubur Land",
    agent_image: "https://i.pravatar.cc/150?u=joko"
  },
  {
    id: 7,
    title: "Ruko Komersial di Kelapa Gading",
    type: "Komersial",
    transaction: "Jual",
    price: "Rp3.200.000.000",
    location: "Kelapa Gading, Jakarta Utara",
    address: "Jl. Boulevard Artha Gading, Kelapa Gading",
    lat: -6.1483,
    lng: 106.8933,
    bedrooms: 0,
    bathrooms: 2,
    carports: 2,
    land_size: "80 m2",
    building_size: "160 m2",
    certificate: "SHM",
    image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&q=80",
    description: "Ruko komersial strategis di Kelapa Gading Jakarta Utara. Lokasi padat dengan lalu lintas tinggi. Cocok untuk toko, kafe, atau kantor.",
    features: ["Lokasi strategis", "Lalu lintas tinggi", "2 lantai", "Parkir luas"],
    agent_name: "Andi Setiawan",
    agent_phone: "082155667788",
    agent_agency: "Komersial Jaksel",
    agent_image: "https://i.pravatar.cc/150?u=andi"
  },
  {
    id: 8,
    title: "Apartemen 1 Kamar di Senayan",
    type: "Apartemen",
    transaction: "Sewa",
    price: "Rp6.500.000 / bln",
    location: "Senayan, Jakarta Selatan",
    address: "Jl. Asia Afrika, Senayan",
    lat: -6.2208,
    lng: 106.8025,
    bedrooms: 1,
    bathrooms: 1,
    carports: 1,
    land_size: "-",
    building_size: "45 m2",
    certificate: "SHM",
    image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&q=80",
    description: "Apartemen 1 kamar strategis di Senayan, Jakarta Selatan. Dekat dengan GBK, Senayan City, dan MRT. Fully furnished siap huni.",
    features: ["Fully furnished", "Dekat MRT", "View taman", "Security 24 jam"],
    agent_name: "Maya Sari",
    agent_phone: "081233445566",
    agent_agency: "Senayan Apartments",
    agent_image: "https://i.pravatar.cc/150?u=maya"
  },
  {
    id: 9,
    title: "Green Amalia Kota Batu",
    type: "Rumah",
    transaction: "Jual",
    price: "Rp500.000.000",
    location: "Kota wisata Batu",
    address: "Jl. Hasanudin No.145, Junrejo, Kec. Junrejo, Kota Batu, Jawa Timur 65321",
    lat: -7.8712,
    lng: 112.5283,
    bedrooms: 2,
    bathrooms: 2,
    carports: 1,
    land_size: "72 m2",
    building_size: "60 m2",
    certificate: "SHM",
    image: "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800&q=80",
    description: "Cluster mewah di kota wisata Batu, nyaman dan asri, one gate system.",
    features: ["One gate system"],
    agent_name: "Rustam Sinergi",
    agent_phone: "085210345689",
    agent_agency: "Sinergiland",
    agent_image: "https://i.pravatar.cc/150?u=rustam"
  }
];

function sendJson(res, code, obj) {
  res.writeHead(code, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*'
  });
  res.end(JSON.stringify(obj));
}

function parsePrice(str) {
  const num = String(str || '').replace(/[^0-9]/g, '');
  return num ? parseInt(num, 10) : 0;
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

  const url = new URL(req.url, 'https://vercel.app');

  if (req.method === 'GET' && url.pathname === '/api/properties') {
    let data = [...PROPERTIES];

    if (url.searchParams.get('type')) {
      data = data.filter(p => p.type === url.searchParams.get('type'));
    }
    if (url.searchParams.get('transaction')) {
      data = data.filter(p => p.transaction === url.searchParams.get('transaction'));
    }
    if (url.searchParams.get('location')) {
      const q = url.searchParams.get('location').toLowerCase();
      data = data.filter(p =>
        (p.location && p.location.toLowerCase().includes(q)) ||
        (p.address && p.address.toLowerCase().includes(q))
      );
    }

    const sort = url.searchParams.get('sort') || 'terbaru';
    if (sort === 'harga-terendah') {
      data.sort((a, b) => parsePrice(a.price) - parsePrice(b.price));
    } else if (sort === 'harga-tertinggi') {
      data.sort((a, b) => parsePrice(b.price) - parsePrice(a.price));
    } else {
      data.sort((a, b) => b.id - a.id);
    }

    sendJson(res, 200, data);
    return;
  }

  const idMatch = url.pathname.match(/^\/api\/properties\/(\d+)$/);
  if (req.method === 'GET' && idMatch) {
    const p = PROPERTIES.find(x => x.id === Number(idMatch[1]));
    if (!p) { sendJson(res, 404, { error: 'Properti tidak ditemukan' }); return; }
    sendJson(res, 200, p);
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/properties') {
    sendJson(res, 403, { error: 'Admin write disabled on Vercel free tier. Use external database for CRUD.' });
    return;
  }

  if (req.method === 'PUT' && idMatch) {
    sendJson(res, 403, { error: 'Admin write disabled on Vercel free tier. Use external database for CRUD.' });
    return;
  }

  if (req.method === 'DELETE' && idMatch) {
    sendJson(res, 403, { error: 'Admin write disabled on Vercel free tier. Use external database for CRUD.' });
    return;
  }

  sendJson(res, 404, { error: 'Endpoint tidak ditemukan' });
};
    
