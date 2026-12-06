(function() {
  const API_BASE = '/api/properties';
  const grid = document.getElementById('listings-grid');
  const listingsTitle = document.getElementById('listings-title');
  const listingsCount = document.getElementById('listings-count');
  const chips = document.querySelectorAll('.chip');
  const sortSelect = document.getElementById('sort-select');
  const modal = document.getElementById('detail-modal');
  const modalClose = document.getElementById('detail-modal-close');
  const modalBody = document.getElementById('detail-modal-body');

  // Share menu
  const shareMenu = document.getElementById('share-menu');
  const shareClose = document.getElementById('share-close');
  let shareUrl = '';

  // Map state
  let map = null;
  let markers = [];

  let state = {
    filter: '',
    sort: 'terbaru',
    search: '',
    view: 'grid'
  };

  function escapeHtml(text) {
    if (text == null) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function initMap() {
    if (!document.getElementById('map')) return;
    map = L.map('map', {
      center: [-6.2088, 106.8456],
      zoom: 12,
      zoomControl: true
    });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(map);
  }

  function clearMarkers() {
    markers.forEach(m => map.removeLayer(m));
    markers = [];
  }

  function addMarkers(properties) {
    if (!map) return;
    clearMarkers();
    properties.forEach(p => {
      if (!p.lat || !p.lng) return;
      const marker = L.marker([p.lat, p.lng], { title: p.title })
        .bindPopup(`
          <div style="font-family:Inter,sans-serif;min-width:200px;">
            <h3 style="margin:0 0 6px 0;font-size:16px;font-weight:800;color:#111827;">${escapeHtml(p.title)}</h3>
            <p style="margin:0 0 8px 0;color:#4b5563;font-size:13px;">${escapeHtml(p.location)}</p>
            <div style="font-size:14px;font-weight:800;color:#10B981;margin-bottom:6px;">${escapeHtml(p.price)}</div>
            <a href="#" style="display:inline-block;background:#10B981;color:#fff;padding:6px 12px;border-radius:6px;font-size:13px;font-weight:600;text-decoration:none;">Lihat Detail</a>
          </div>
        `);
      markers.push(marker.addTo(map));
    });
  }

  function showMarker(p) {
    if (!map) return;
    map.setView([p.lat, p.lng], 16);
    markers.forEach(m => {
      if (m.options.title === p.title) m.openPopup();
    });
  }

  // Share
  function openShare(url) {
    shareUrl = url;
    shareMenu.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeShare() {
    shareMenu.classList.remove('open');
    document.body.style.overflow = '';
  }
  window.openShare = openShare;
  window.closeShare = closeShare;

  async function copyToClipboard(text) {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(text);
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
  }

  // Fetch
  async function fetchProperties() {
    const params = new URLSearchParams();
    if (state.filter) params.append('type', state.filter);
    if (state.sort) params.append('sort', state.sort);
    if (state.search) params.append('location', state.search);
    try {
      const res = await fetch(`${API_BASE}?${params.toString()}`);
      if (!res.ok) throw new Error('Gagal memuat data');
      return await res.json();
    } catch (err) {
      console.error(err);
      grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:48px;color:#6b7280;">Gagal memuat data dari server.</div>';
      return [];
    }
  }

  // Render cards (Rumah123 style)
  async function render() {
    const data = await fetchProperties();
    listingsTitle.textContent = state.filter
      ? (state.filter === 'Jual' ? 'Dijual' : state.filter === 'Sewa' ? 'Disewa' : state.filter)
      : state.search ? `Hasil pencarian: "${state.search}"` : 'Properti Terbaru';
    listingsCount.textContent = data.length + ' properti ditemukan';
    grid.innerHTML = '';
    if (data.length === 0) {
      grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:48px;color:#6b7280;">Tidak ada properti yang cocok.</div>';
      addMarkers([]);
      return;
    }
    addMarkers(data);
    data.forEach(p => {
      const cardUrl = `${window.location.origin}/#properti-${p.id}`;
      const card = document.createElement('article');
      card.className = 'property-card';
      card.innerHTML = `
        <div class="card-image">
          <img src="${(p.images && p.images[0]) || p.image || 'https://images.unsplash.com/photo-1560185007-cd43b0511e6a?w=800&q=80'}" alt="${escapeHtml(p.title)}" onerror="this.src='https://images.unsplash.com/photo-1560185007-cd43b0511e6a?w=800&q=80'">
          <span class="card-badge ${p.transaction === 'Sewa' ? 'rent' : ''}">${p.transaction === 'Jual' ? 'Dijual' : 'Disewa'}</span>
        </div>
        <div class="card-content">
          <div class="card-title">${escapeHtml(p.title)}</div>
          <div class="card-location">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
            ${escapeHtml(p.location)}
          </div>
          <div class="card-features">
            <div class="card-feature"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg><span>${p.bedrooms || 0} kamar</span></div>
            <div class="card-feature"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3 2-3h5a2 2 0 0 1 2 2z"></path></svg><span>${p.bathrooms || 0} kamar mandi</span></div>
            <div class="card-feature"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="9" y1="21" x2="9" y2="7"></line><line x1="15" y1="21" x2="15" y2="7"></line></svg><span>${p.land_size || '-'}</span></div>
          </div>
          <div class="card-price">${escapeHtml(p.price)}</div>
          <button class="share-btn" onclick="event.stopPropagation(); openShare('${escapeHtml(cardUrl)}');" title="Bagikan properti">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="9" r="3"></circle><path d="M21 21a-9 9 0 0 0-9-9-9 9 0 0 0-9 9"></path></svg>
            Bagikan
          </button>
        </div>
      `;
      card.addEventListener('click', () => { openDetail(p.id); showMarker(p); });
      grid.appendChild(card);
    });
  }

  async function openDetail(id) {
    try {
      const res = await fetch(`${API_BASE}/${id}`);
      if (!res.ok) throw new Error('Properti tidak ditemukan');
      const p = await res.json();
      const detailUrl = `${window.location.origin}/#properti-${p.id}`;
      const images = Array.isArray(p.images) && p.images.length > 0 ? p.images : (p.image ? [p.image] : ['https://images.unsplash.com/photo-1560185007-cd43b0511e6a?w=800&q=80']);
      window.detailImages = images;
      window.detailIdx = 0;

      const slidesHtml = images.map((img, i) => `
        <div class="detail-slide ${i === 0 ? 'active' : ''}" style="position:absolute;top:0;left:0;width:100%;height:100%;opacity:${i === 0 ? 1 : 0};transition:opacity 0.3s ease;">
          <img src="${escapeHtml(img)}" alt="${escapeHtml(p.title)}" style="width:100%;height:100%;object-fit:cover;" onerror="this.src='https://images.unsplash.com/photo-1560185007-cd43b0511e6a?w=800&q=80'">
        </div>
      `).join('');

      const dotsHtml = images.map((_, i) => `
        <button class="detail-dot" data-idx="${i}" style="background:${i === 0 ? '#10B981' : '#d1d5db'};border:none;width:8px;height:8px;border-radius:50%;cursor:pointer;padding:0;margin:0 4px;"></button>
      `).join('');

      modalBody.innerHTML = `
        <div style="padding:0; display:flex; flex-direction:column;">
          <div style="position:relative; height:300px; background:#f3f4f6; overflow:hidden; border-radius:20px 20px 0 0;">
            ${slidesHtml}
            ${images.length > 1 ? `
              <button id="detail-prev" style="position:absolute;top:50%;left:16px;transform:translateY(-50%);background:rgba(0,0,0,0.4);color:#fff;border:none;width:36px;height:36px;border-radius:50%;cursor:pointer;z-index:10;display:flex;align-items:center;justify-content:center;font-size:18px;">&#10094;</button>
              <button id="detail-next" style="position:absolute;top:50%;right:16px;transform:translateY(-50%);background:rgba(0,0,0,0.4);color:#fff;border:none;width:36px;height:36px;border-radius:50%;cursor:pointer;z-index:10;display:flex;align-items:center;justify-content:center;font-size:18px;">&#10095;</button>
              <div id="detail-dots" style="position:absolute;bottom:16px;left:50%;transform:translateX(-50%);display:flex;gap:4px;z-index:10;">${dotsHtml}</div>
            ` : ''}
            <span class="card-badge ${p.transaction === 'Sewa' ? 'rent' : ''}" style="position:absolute;top:16px;left:16px;z-index:2;">${p.transaction === 'Jual' ? 'Dijual' : 'Disewa'}</span>
            <button class="modal-close" style="position:absolute;top:16px;right:16px;z-index:10;width:40px;height:40px;background:rgba(255,255,255,0.9);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:24px;">&times;</button>
          </div>
          <div style="padding:24px; display:flex; flex-direction:column; gap:20px;">
            <div>
              <h2 style="font-size:24px;font-weight:800;margin-bottom:8px;">${escapeHtml(p.title)}</h2>
              <div style="display:flex;gap:12px;align-items:center;color:#6b7280;font-size:13px;">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:16px;height:16px;"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                <span>${escapeHtml(p.address)}</span>
              </div>
            </div>
            <div style="display:flex;gap:16px;flex-wrap:wrap;">
              <div style="flex:1;min-width:140px;">
                <div style="font-size:12px;color:#6b7280;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:4px;">Harga</div>
                <div style="font-size:22px;font-weight:800;color:#10B981;">${escapeHtml(p.price)}</div>
              </div>
              <div style="flex:1;min-width:140px;">
                <div style="font-size:12px;color:#6b7280;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:4px;">Sertifikat</div>
                <div style="font-size:16px;font-weight:600;">${escapeHtml(p.certificate || '-')}</div>
              </div>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:12px;">
              <div style="padding:12px;background:#f3f4f6;border-radius:8px;text-align:center;">
                <div style="font-size:12px;color:#6b7280;">Kamar Tidur</div>
                <div style="font-size:18px;font-weight:700;">${p.bedrooms || 0}</div>
              </div>
              <div style="padding:12px;background:#f3f4f6;border-radius:8px;text-align:center;">
                <div style="font-size:12px;color:#6b7280;">Kamar Mandi</div>
                <div style="font-size:18px;font-weight:700;">${p.bathrooms || 0}</div>
              </div>
              <div style="padding:12px;background:#f3f4f6;border-radius:8px;text-align:center;">
                <div style="font-size:12px;color:#6b7280;">Luas Tanah</div>
                <div style="font-size:18px;font-weight:700;">${p.land_size || '-'}</div>
              </div>
              <div style="padding:12px;background:#f3f4f6;border-radius:8px;text-align:center;">
                <div style="font-size:12px;color:#6b7280;">Luas Bangunan</div>
                <div style="font-size:18px;font-weight:700;">${p.building_size || '-'}</div>
              </div>
            </div>
            <div>
              <div style="font-size:14px;font-weight:700;color:#111827;margin-bottom:8px;">Deskripsi</div>
              <p style="color:#374151;line-height:1.7;">${escapeHtml(p.description)}</p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
              ${(p.features || []).map(f => `<span style="display:inline-flex;align-items:center;gap:6px;padding:6px 12px;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:8px;font-size:13px;color:#047857;"><svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'><polyline points='20 6 9 17 4 12'></polyline></svg>${escapeHtml(f)}</span>`).join('')}
            </div>
            <div style="border-top:1px solid#e5e7eb;padding-top:20px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;">
              <div>
                <div style="font-size:12px;color:#6b7280;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:4px;">Agen Properti</div>
                <div style="display:flex;align-items:center;gap:12px;">
                  <img src="${p.agent_image || 'https://i.pravatar.cc/150'}" alt="Agen" style="width:40px;height:40px;border-radius:50%;object-fit:cover;border:2px solid #fff;box-shadow:0 2px 4px rgba(0,0,0,0.1);">
                  <div>
                    <div style="font-size:15px;font-weight:700;color:#111827;">${escapeHtml(p.agent_name || '-')}</div>
                    <div style="font-size:13px;color:#6b7280;">${escapeHtml(p.agent_agency || '-')}</div>
                  </div>
                </div>
              </div>
              <div style="display:flex;gap:10px;">
                <a href="https://wa.me/62${(p.agent_phone || '085210345689').replace(/[^0-9]/g,'').replace(/^0/,'')}" target="_blank" class="btn-primary" style="padding:12px 20px;font-size:15px;">Hubungi WA</a>
                <button class="share-btn" style="padding:0; width:44px; height:44px; display:inline-flex; align-items:center; justify-content:center;" onclick="event.stopPropagation(); openShare('${escapeHtml(detailUrl)}');">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="9" r="3"></circle><path d="M21 21a-9 9 0 0 0-9-9-9 9 0 0 0-9 9"></path></svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      `;

      if (images.length > 1) {
        const btnPrev = document.getElementById('detail-prev');
        const btnNext = document.getElementById('detail-next');
        const dotsContainer = document.getElementById('detail-dots');
        btnPrev.onclick = window.detailPrev;
        btnNext.onclick = window.detailNext;
        dotsContainer.querySelectorAll('.detail-dot').forEach((dot, i) => {
          dot.onclick = () => window.detailSlide(i);
        });
      }
      modal.style.display = 'flex';
      document.body.style.overflow = 'hidden';
      if (map) showMarker(p);
    } catch (err) {
      console.error(err);
      alert('Gagal memuat detail properti.');
    }
  }

  function closeDetail() {
    modal.style.display = 'none';
    document.body.style.overflow = '';
  }

  // Carousel
  window.detailSlide = (idx) => {
    window.detailIdx = idx;
    const slides = document.querySelectorAll('.detail-slide');
    const dots = document.querySelectorAll('.detail-dot');
    const imgs = window.detailImages || [];
    slides.forEach((s, i) => { s.style.opacity = i === window.detailIdx ? 1 : 0; });
    dots.forEach((d, i) => { d.style.background = i === window.detailIdx ? '#10B981' : '#d1d5db'; });
  };
  window.detailPrev = () => {
    const imgs = window.detailImages || [];
    window.detailIdx = (window.detailIdx - 1 + imgs.length) % imgs.length;
    window.detailSlide(window.detailIdx);
  };
  window.detailNext = () => {
    const imgs = window.detailImages || [];
    window.detailIdx = (window.detailIdx + 1) % imgs.length;
    window.detailSlide(window.detailIdx);
  };

  // Events
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      chips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      state.filter = chip.dataset.filter;
      render();
    });
  });
  sortSelect.addEventListener('change', (e) => { state.sort = e.target.value; render(); });
  modalClose.addEventListener('click', closeDetail);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeDetail(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeDetail(); closeShare(); } });

  // Share menu
  shareClose.addEventListener('click', closeShare);
  shareMenu.addEventListener('click', (e) => { if (e.target === shareMenu) closeShare(); });
  document.getElementById('share-wa').addEventListener('click', (e) => {
    e.preventDefault(); closeShare();
    const text = encodeURIComponent('Lihat properti ini di sinergiland.com: ' + shareUrl);
    window.open('https://wa.me/?text=' + text, '_blank');
  });
  document.getElementById('share-fb').addEventListener('click', (e) => {
    e.preventDefault(); closeShare();
    window.open('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(shareUrl), '_blank');
  });
  document.getElementById('share-ig').addEventListener('click', (e) => {
    e.preventDefault(); closeShare();
    window.open('https://www.instagram.com/sinergi_land/', '_blank');
  });
  document.getElementById('share-x').addEventListener('click', (e) => {
    e.preventDefault(); closeShare();
    const text = encodeURIComponent('Lihat properti ini di sinergiland.com: ' + shareUrl);
    window.open('https://twitter.com/intent/tweet?text=' + text + '&url=' + encodeURIComponent(shareUrl), '_blank');
  });
  document.getElementById('share-copy').addEventListener('click', async (e) => {
    e.preventDefault();
    await copyToClipboard(shareUrl);
    closeShare();
    alert('Tautan properti telah disalin ke clipboard.');
  });

  // Search
  function bindSearch(formId, locId, typeId, transId) {
    const form = document.getElementById(formId);
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const loc = document.getElementById(locId).value.toLowerCase().trim();
      const type = document.getElementById(typeId).value;
      const trans = document.getElementById(transId).value;
      chips.forEach(c => c.classList.remove('active'));
      state.search = loc;
      state.filter = type || trans || '';
      render();
    });
  }
  bindSearch('hero-search-mobile', 'search-location-mobile', 'search-type-mobile', 'search-transaction-mobile');
  bindSearch('hero-search-desktop', 'search-location-desktop', 'search-type-desktop', 'search-transaction-desktop');

  // Init
  render();
  initMap();
})();
```

---
