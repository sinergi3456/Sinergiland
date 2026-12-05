// ==================================================
// SinergiLand — Admin Panel Script
// ==================================================

// Data disimpan di localStorage
let localProperties = JSON.parse(localStorage.getItem('sinergiland_properties')) || [];
let editId = null;

// Ambil data awal dari data.js kalau belum ada di localStorage
document.addEventListener('DOMContentLoaded', function() {
  if (typeof properties !== 'undefined' && localProperties.length === 0) {
    localProperties = [...properties];
    saveData();
  }
  renderPropertyList();
  initForm();
});

// Simpan data ke localStorage
function saveData() {
  localStorage.setItem('sinergiland_properties', JSON.stringify(localProperties));
}

// Render daftar properti
function renderPropertyList() {
  const container = document.getElementById('property-list-container');
  if (!container) return;
  
  if (localProperties.length === 0) {
    container.innerHTML = '<p style="color: #6B7280; text-align:center; padding:20px;">Belum ada data properti.</p>';
    return;
  }

  container.innerHTML = localProperties.map((item, idx) => `
    <div class="property-item">
      <div>
        <strong>${item.title}</strong>
        <div style="font-size:0.9rem; color:#6B7280;">${item.location} — ${item.price}</div>
      </div>
      <div class="property-actions">
        <button class="btn-outline btn-sm" onclick="editProperty(${idx})">Edit</button>
        <button class="btn-primary btn-sm btn-danger" onclick="deleteProperty(${idx})">Hapus</button>
      </div>
    </div>
  `).join('');
}

// Inisialisasi form
function initForm() {
  const form = document.getElementById('property-form');
  const cancelBtn = document.getElementById('btn-cancel');
  
  if (form) {
    form.addEventListener('submit', function(e) {
      e.preventDefault();
      
      const newItem = {
        id: editId !== null ? localProperties[editId].id : Date.now(),
        title: document.getElementById('prop-title').value,
        location: document.getElementById('prop-location').value,
        price: document.getElementById('prop-price').value,
        type: document.getElementById('prop-type').value,
        bedrooms: parseInt(document.getElementById('prop-bedrooms').value) || 0,
        bathrooms: parseInt(document.getElementById('prop-bathrooms').value) || 0,
        landSize: document.getElementById('prop-land').value || '-',
        buildingSize: document.getElementById('prop-building').value || '-',
        image: document.getElementById('prop-image').value || 'https://images.unsplash.com/photo-1560448075-bb485b067938?w=600&h=400&fit=crop',
        description: document.getElementById('prop-desc').value || ''
      };

      if (editId !== null) {
        localProperties[editId] = newItem;
        editId = null;
        document.getElementById('form-title').textContent = 'Tambah Properti Baru';
        if (cancelBtn) cancelBtn.style.display = 'none';
      } else {
        localProperties.unshift(newItem);
      }

      saveData();
      renderPropertyList();
      form.reset();
      alert('✅ Data berhasil disimpan! Buka halaman utama untuk melihat hasilnya.');
    });
  }

  if (cancelBtn) {
    cancelBtn.addEventListener('click', function() {
      editId = null;
      document.getElementById('form-title').textContent = 'Tambah Properti Baru';
      this.style.display = 'none';
    });
  }
}

// Edit properti
window.editProperty = function(idx) {
  const item = localProperties[idx];
  editId = idx;
  
  document.getElementById('form-title').textContent = 'Edit Properti';
  document.getElementById('prop-title').value = item.title;
  document.getElementById('prop-location').value = item.location;
  document.getElementById('prop-price').value = item.price;
  document.getElementById('prop-type').value = item.type;
  document.getElementById('prop-bedrooms').value = item.bedrooms;
  document.getElementById('prop-bathrooms').value = item.bathrooms;
  document.getElementById('prop-land').value = item.landSize;
  document.getElementById('prop-building').value = item.buildingSize;
  document.getElementById('prop-image').value = item.image;
  document.getElementById('prop-desc').value = item.description;
  
  const cancelBtn = document.getElementById('btn-cancel');
  if (cancelBtn) cancelBtn.style.display = 'inline-flex';
  
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

// Hapus properti
window.deleteProperty = function(idx) {
  if (confirm('Yakin ingin menghapus properti ini?')) {
    localProperties.splice(idx, 1);
    saveData();
    renderPropertyList();
  }
};
