(function() {
  const API_BASE = '/api/properties';
  const LOGIN_API = '/api/admin/login';
  const ME_API = '/api/admin/me';
  const LOGOUT_API = '/api/admin/logout';

  let currentToken = null;
  let editId = null;
  let imagesBase64 = [];
  let agentImageBase64 = null;

  // Elements
  const propertyModal = document.getElementById('property-modal');
  const modalClose = document.getElementById('modal-close');
  const propertyForm = document.getElementById('property-form');
  const btnSave = document.getElementById('btn-save');
  const modalTitle = document.getElementById('modal-title');
  const propAction = document.getElementById('prop-action');
  const propId = document.getElementById('prop-id');

  // File inputs
  const imagesInput = document.getElementById('prop-images');
  const imagesList = document.getElementById('images-list');
  const imagesPreview = document.getElementById('images-preview');
  const agentInput = document.getElementById('prop-agent-image');
  const agentPreview = document.getElementById('agent-preview');

  // Init
  function init() {
    checkAuth();
    setupListeners();
    loadProperties();
  }

  function checkAuth() {
    fetch(ME_API, { credentials: 'include' })
      .then(res => {
        if (!res.ok) throw new Error('Not authenticated');
        return res.json();
      })
      .then(data => {
        currentToken = data.token || currentToken;
        document.getElementById('topbar-user').textContent = 'Login sebagai: ' + (data.username || 'admin');
      })
      .catch(() => {
        window.location.href = 'admin.html';
      });
  }

  function setupListeners() {
    // Menu navigation
    document.getElementById('menu-properti').addEventListener('click', (e) => { e.preventDefault(); loadProperties(); });
    document.getElementById('menu-tambah').addEventListener('click', (e) => { e.preventDefault(); openAddModal(); });
    document.getElementById('menu-logout').addEventListener('click', (e) => { e.preventDefault(); logout(); });

    // Modal close
    modalClose.addEventListener('click', closeModal);
    propertyModal.addEventListener('click', (e) => { if (e.target === propertyModal) closeModal(); });

    // Form submit
    propertyForm.addEventListener('submit', (e) => {
      e.preventDefault();
      saveProperty();
    });

    // Image file input
    imagesInput.addEventListener('change', handleImagesSelect);
    agentInput.addEventListener('change', handleAgentSelect);
  }

  function loadProperties() {
    const tbody = document.getElementById('table-body');
    const empty = document.getElementById('empty-state');
    const tableWrap = document.getElementById('table-wrap');

    fetch(API_BASE)
      .then(res => res.json())
      .then(data => {
        const props = Array.isArray(data) ? data : [];
        updateStats(props);
        renderTable(props, tbody, empty, tableWrap);
      })
      .catch(() => {
        tbody.innerHTML = '';
        empty.style.display = 'block';
        tableWrap.style.display = 'none';
      });
  }

  function updateStats(props) {
    document.getElementById('stat-total').textContent = props.length;
    document.getElementById('stat-jual').textContent = props.filter(p => p.transaction === 'Jual').length;
    document.getElementById('stat-sewa').textContent = props.filter(p => p.transaction === 'Sewa').length;
  }

  function renderTable(props, tbody, empty, tableWrap) {
    tbody.innerHTML = '';
    if (props.length === 0) {
      empty.style.display = 'block';
      tableWrap.style.display = 'none';
      return;
    }
    empty.style.display = 'none';
    tableWrap.style.display = 'block';

    props.forEach(p => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${p.id}</td>
        <td><strong>${escapeHtml(p.title || '-')}</strong></td>
        <td>${escapeHtml(p.address || p.location || '-')}</td>
        <td>${escapeHtml(p.type || '-')}</td>
        <td><span class="badge ${p.transaction === 'Jual' ? 'badge-jual' : 'badge-sewa'}">${p.transaction === 'Jual' ? 'Dijual' : 'Disewa'}</span></td>
        <td>${escapeHtml(p.price || '-')}</td>
        <td>
          <button class="btn-action btn-edit" onclick="openEditModal(${p.id})">Edit</button>
          <button class="btn-action btn-delete" onclick="deleteProperty(${p.id})">Hapus</button>
        </td>
      `;
      tbody.appendChild(tr);
    });
  }

  function openAddModal() {
    editId = null;
    propAction.value = 'add';
    propId.value = '';
    modalTitle.textContent = 'Tambah Properti';
    propertyForm.reset();
    imagesBase64 = [];
    agentImageBase64 = null;
    imagesList.textContent = '';
    imagesPreview.innerHTML = '';
    agentPreview.src = '';
    agentPreview.style.display = 'none';
    btnSave.disabled = false;
    btnSave.textContent = 'Simpan Properti';
    propertyModal.classList.add('show');
  }

  function openEditModal(id) {
    fetch(`${API_BASE}/${id}`)
      .then(res => res.json())
      .then(p => {
        editId = p.id;
        propAction.value = 'edit';
        propId.value = p.id;
        modalTitle.textContent = 'Edit Properti';
        document.getElementById('prop-title').value = p.title || '';
        document.getElementById('prop-address').value = p.address || '';
        document.getElementById('prop-type').value = p.type || '';
        document.getElementById('prop-transaction').value = p.transaction || 'jual';
        document.getElementById('prop-price').value = p.price || '';
        document.getElementById('prop-bedrooms').value = p.bedrooms || '';
        document.getElementById('prop-bathrooms').value = p.bathrooms || '';
        document.getElementById('prop-land-size').value = p.land_size || '';
        document.getElementById('prop-building-size').value = p.building_size || '';
        document.getElementById('prop-certificate').value = p.certificate || '';
        document.getElementById('prop-description').value = p.description || '';
        document.getElementById('prop-agent-name').value = p.agent_name || '';
        document.getElementById('prop-agent-agency').value = p.agent_agency || '';
        document.getElementById('prop-agent-phone').value = p.agent_phone || '';
        document.getElementById('prop-lat').value = p.lat || '';
        document.getElementById('prop-lng').value = p.lng || '';

        imagesBase64 = Array.isArray(p.images) ? p.images : (p.image ? [p.image] : []);
        agentImageBase64 = p.agent_image || null;

        renderImagesPreview();
        if (agentImageBase64) {
          agentPreview.src = agentImageBase64;
          agentPreview.style.display = 'block';
        } else {
          agentPreview.src = '';
          agentPreview.style.display = 'none';
        }

        imagesList.textContent = imagesBase64.length + ' gambar';
        btnSave.disabled = false;
        btnSave.textContent = 'Simpan Perubahan';
        propertyModal.classList.add('show');
      })
      .catch(() => alert('Gagal memuat data properti.'));
  }

  function closeModal() {
    propertyModal.classList.remove('show');
  }

  function handleImagesSelect(e) {
    const files = Array.from(e.target.files || []);
    if (imagesBase64.length + files.length > 9) {
      alert('Maksimal 9 gambar properti.');
      return;
    }
    files.forEach(file => {
      if (!file.type.match('image/jpeg') && !file.type.match('image/jpg')) {
        alert('Hanya file JPEG yang diizinkan.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (ev) => {
        imagesBase64.push(ev.target.result);
        renderImagesPreview();
        imagesList.textContent = imagesBase64.length + ' gambar';
      };
      reader.readAsDataURL(file);
    });
    imagesInput.value = '';
  }

  function handleAgentSelect(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.match('image/jpeg') && !file.type.match('image/jpg')) {
      alert('Hanya file JPEG yang diizinkan untuk foto agen.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      agentImageBase64 = ev.target.result;
      agentPreview.src = agentImageBase64;
      agentPreview.style.display = 'block';
    };
    reader.readAsDataURL(file);
    agentInput.value = '';
  }

  function renderImagesPreview() {
    imagesPreview.innerHTML = '';
    imagesBase64.forEach((img, idx) => {
      const div = document.createElement('div');
      div.className = 'img-preview-item';
      div.innerHTML = `<img src="${img}"><button class="remove" onclick="removeImage(${idx})">&times;</button>`;
      imagesPreview.appendChild(div);
    });
  }

  window.removeImage = (idx) => {
    imagesBase64.splice(idx, 1);
    renderImagesPreview();
    imagesList.textContent = imagesBase64.length + ' gambar';
  };

  async function saveProperty() {
    const data = {
      title: document.getElementById('prop-title').value,
      address: document.getElementById('prop-address').value,
      location: document.getElementById('prop-address').value,
      type: document.getElementById('prop-type').value,
      transaction: document.getElementById('prop-transaction').value,
      price: document.getElementById('prop-price').value,
      bedrooms: document.getElementById('prop-bedrooms').value,
      bathrooms: document.getElementById('prop-bathrooms').value,
      land_size: document.getElementById('prop-land-size').value,
      building_size: document.getElementById('prop-building-size').value,
      certificate: document.getElementById('prop-certificate').value,
      description: document.getElementById('prop-description').value,
      images: imagesBase64,
      image: imagesBase64[0] || '',
      agent_image: agentImageBase64 || '',
      agent_name: document.getElementById('prop-agent-name').value,
      agent_agency: document.getElementById('prop-agent-agency').value,
      agent_phone: document.getElementById('prop-agent-phone').value,
      lat: document.getElementById('prop-lat').value,
      lng: document.getElementById('prop-lng').value,
    };

    btnSave.disabled = true;
    btnSave.textContent = 'Menyimpan...';

    try {
      if (propAction.value === 'add') {
        const res = await fetch(API_BASE, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + currentToken
          },
          body: JSON.stringify(data)
        });
        if (res.status === 401) { checkAuth(); return; }
        if (!res.ok) throw new Error('Gagal menambahkan properti');
      } else {
        const res = await fetch(`${API_BASE}/${editId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + currentToken
          },
          body: JSON.stringify(data)
        });
        if (res.status === 401) { checkAuth(); return; }
        if (!res.ok) throw new Error('Gagal mengupdate properti');
      }
      closeModal();
      loadProperties();
    } catch (err) {
      alert(err.message);
      btnSave.disabled = false;
      btnSave.textContent = 'Simpan Properti';
    }
  }

  async function deleteProperty(id) {
    if (!confirm('Yakin ingin menghapus properti ini?')) return;
    try {
      const res = await fetch(`${API_BASE}/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': 'Bearer ' + currentToken
        }
      });
      if (res.status === 401) { checkAuth(); return; }
      if (!res.ok) throw new Error('Gagal menghapus properti');
      loadProperties();
    } catch (err) {
      alert(err.message);
    }
  }

  async function logout() {
    try {
      await fetch(LOGOUT_API, {
        method: 'POST',
        headers: { 'Authorization': 'Bearer ' + currentToken }
      });
    } catch (e) {}
    currentToken = null;
    window.location.href = 'admin.html';
  }

  function escapeHtml(text) {
    if (text == null) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  window.openAddModal = openAddModal;
  window.openEditModal = openEditModal;
  window.deleteProperty = deleteProperty;

  init();
})();
```

---
