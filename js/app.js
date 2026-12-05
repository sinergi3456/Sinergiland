// ==================================================
// SinergiLand — Main Application Script
// ==================================================

document.addEventListener('DOMContentLoaded', function() {
  renderProperties(properties);
  initFilters();
  initSearch();
  initShareButtons();
});

// ==================================================
// RENDER PROPERTY CARDS
// ==================================================
function renderProperties(data) {
  const container = document.getElementById('properties-container');
  if (!container) return;

  if (data.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; color: var(--gray-500);">
        <h3>Properti tidak ditemukan</h3>
        <p>Coba ubah kata kunci atau filter pencarian Anda</p>
      </div>
    `;
    return;
  }

  container.innerHTML = data.map(item => `
    <div class="property-card" data-id="${item.id}">
      <div class="card-image">
        <img src="${item.image}" alt="${item.title}" loading="lazy">
        <span class="card-badge ${item.type === 'Disewa' ? 'rent' : ''}">${item.type}</span>
      </div>
      <div class="card-content">
        <h3 class="card-title">${item.title}</h3>
        <p class="card-location">
          📍 ${item.location}
        </p>
        <div class="card-features">
          <span class="card-feature">🛏️ ${item.bedrooms} Kamar</span>
          <span class="card-feature">🚿 ${item.bathrooms} K.Mandi</span>
          <span class="card-feature">📐 ${item.landSize}</span>
        </div>
        <div class="card-price">${item.price}</div>
        <button class="share-btn" data-title="${item.title}" data-url="${window.location.origin}?id=${item.id}">
          📤 Bagikan
        </button>
      </div>
    </div>
  `).join('');
}

// ==================================================
// FILTER FUNCTIONS
// ==================================================
function initFilters() {
  const chips = document.querySelectorAll('.chip');
  chips.forEach(chip => {
    chip.addEventListener('click', function() {
      // Toggle active class
      chips.forEach(c => c.classList.remove('active'));
      this.classList.add('active');

      const filter = this.dataset.filter;
      let filtered;

      if (filter === 'semua') {
        filtered = properties;
      } else {
        filtered = properties.filter(p => p.type === filter);
      }

      renderProperties(filtered);
    });
  });
}

// ==================================================
// SEARCH FUNCTIONS
// ==================================================
function initSearch() {
  const searchInput = document.getElementById('search-input');
  const typeSelect = document.getElementById('search-type');
  const searchBtn = document.getElementById('search-btn');

  const doSearch = () => {
    const keyword = searchInput ? searchInput.value.trim().toLowerCase() : '';
    const type = typeSelect ? typeSelect.value : 'semua';

    let filtered = properties;

    if (type !== 'semua') {
      filtered = filtered.filter(p => p.type === type);
    }

    if (keyword) {
      filtered = filtered.filter(p =>
        p.title.toLowerCase().includes(keyword) ||
        p.location.toLowerCase().includes(keyword) ||
        p.description.toLowerCase().includes(keyword)
      );
    }

    renderProperties(filtered);
  };

  if (searchBtn) searchBtn.addEventListener('click', doSearch);
  if (searchInput) searchInput.addEventListener('keypress', e => {
    if (e.key === 'Enter') doSearch();
  });
  if (typeSelect) typeSelect.addEventListener('change', doSearch);
}

// ==================================================
// SHARE FUNCTIONS
// ==================================================
function initShareButtons() {
  document.addEventListener('click', function(e) {
    if (e.target.classList.contains('share-btn')) {
      const title = e.target.dataset.title;
      const url = e.target.dataset.url;

      if (navigator.share) {
        navigator.share({
          title: title,
          url: url
        }).catch(err => console.log('Share cancelled'));
      } else {
        // Fallback: copy link
        navigator.clipboard.writeText(url).then(() => {
          alert('Link berhasil disalin ke papan klip!');
        });
      }
    }
  });
}

// ==================================================
// MOBILE MENU TOGGLE
// ==================================================
const navToggle = document.querySelector('.nav-toggle');
if (navToggle) {
  navToggle.addEventListener('click', function() {
    alert('Menu seluler dapat ditambahkan sesuai kebutuhan!');
  });
}
