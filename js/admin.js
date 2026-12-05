const API = '/api/properties';
let currentToken = null;
let editingId = null;
let currentPage = 'listings';
let selectedImages = [];

// ---------- Elements ----------
const loginView = document.getElementById('login-view');
const adminView = document.getElementById('admin-view');
const loginForm = document.getElementById('login-form');
const loginError = document.getElementById('login-error');
const adminUserDisplay = document.getElementById('admin-user-display');
const sidebarLinks = document.querySelectorAll('.admin-sidebar-nav a');

const fImages = document.getElementById('f-images');
const imagePreview = document.getElementById('image-preview');
const imageCount = document.getElementById('image-count');

const fAgentImage = document.getElementById('f-agent-image');
const agentImagePreview = document.getElementById('agent-image-preview');
let agentImageData = null;

const tableBody = document.getElementById('admin-table-body');
const statTotal = document.getElementById('stat-total');
const statJual = document.getElementById('stat-jual');
const statSewa = document.getElementById('stat-sewa');

const modal = document.getElementById('property-modal');
const modalTitle = document.getElementById('modal-title');
const propertyForm = document.getElementById('property-form');
const modalClose = document.getElementById('modal-close');
const btnCancel = document.getElementById('btn-cancel');
const btnSave = document.getElementById('btn-save');
const saveError = document.getElementById('save-error');

// ---------- Init ----------
async function init() {
  const res = await fetch('/api/admin/me');
  const data = await res.json();
  if (data.loggedIn) {
    currentToken = getCookie('admin_token');
    adminUserDisplay.textContent = 'Halo, ' + data.user;
    showAdmin();
    showPage('listings');
  } else {
    showLogin();
  }
}

// ---------- Page switching ----------
function showPage(page, e) {
  if (e) e.preventDefault();
  currentPage = page;
  sidebarLinks.forEach(a => a.classList.remove('active'));
  const target = document.querySelector('.admin-sidebar-nav a[onclick*="\'' + page + '\'"]');
  if (target) target.classList.add('active');

  document.getElementById('page-title').textContent =
    page === 'listings' ? 'Daftar Properti' : 'Tambah Properti';
  document.getElementById('page-subtitle').textContent =
    page === 'listings' ? 'Kelola semua listing properti' : 'Tambahkan listing properti baru';

  if (page === 'listings') {
    loadProperties();
  }
}

// ---------- Auth ----------
async function handleLogin(ev) {
  ev.preventDefault();
  const user = document.getElementById('admin-user').value;
  const pass = document.getElementById('admin-pass').value;
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: user, password: pass })
  });
  const data = await res.json();
  if (data.ok) {
    loginError.style.display = 'none';
    currentToken = data.token;
    adminUserDisplay.textContent = 'Halo, ' + user;
    showAdmin();
    showPage('listings');
  } else {
    loginError.style.display = 'block';
  }
}

async function logout() {
  await fetch('/api/admin/logout', { method: 'POST' });
  currentToken = null;
  document.cookie = 'admin_token=; Path=/; Max-Age=0';
  showLogin();
}

function showLogin() {
  loginView.style.display = 'block';
  adminView.style.display = 'none';
}

function showAdmin() {
  loginView.style.display = 'none';
  adminView.style.display = 'block';
}

function getCookie(name) {
  const v = document.cookie.match('(?:^|; )' + name + '=([^;]*)');
  return v ? v[1] : null;
}

// ---------- Image handling ----------
function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function handleImageSelect(ev) {
  const files = Array.from(ev.target.files || []).filter(f => {
    const ext = f.name.toLowerCase();
    return ext.endsWith('.jpg') || ext.endsWith('.jpeg') ||
           ext.endsWith('.jfif') || ext.endsWith('.pjpeg') ||
           ext.endsWith('.pjp');
  });

  if (selectedImages.length + files.length > 9) {
    alert(`Maksimal 9 gambar. Sudah memilih ${selectedImages.length}, masih boleh menambah ${9 - selectedImages.length}.`);
    ev.target.value = '';
    return;
  }

  for (const f of files) {
    if (selectedImages.length >= 9) break;
    const dataUrl = await readFileAsDataURL(f);
    selectedImages.push({ name: f.name, data: dataUrl });
  }

  ev.target.value = '';
  renderImagePreviews();
}

function removeImage(index) {
  selectedImages.splice(index, 1);
  renderImagePreviews();
}

function renderImagePreviews() {
  imagePreview.innerHTML = '';
  selectedImages.forEach((img, i) => {
    const wrap = document.createElement('div');
    wrap.className = 'image-preview-wrap';
    wrap.innerHTML = `
      <img src="${img.data}" alt="preview">
      <button class="image-preview-remove" onclick="removeImage(${i})">&times;</button>
    `;
    imagePreview.appendChild(wrap);
  });
  imageCount.textContent = `${selectedImages.length}/9 gambar`;
}

async function handleAgentImageSelect(ev) {
  const file = ev.target.files[0];
  if (!file) return;
  const ext = file.name.toLowerCase();
  if (!['.jpg', '.jpeg', '.jfif', '.pjpeg', '.pjp'].some(e => ext.endsWith(e))) {
    alert('Hanya file JPEG yang diizinkan.');
    ev.target.value = '';
    return;
  }
  agentImageData = await readFileAsDataURL(file);
  ev.target.value = '';
  agentImagePreview.innerHTML = `
    <img src="${agentImageData}"
         style="width:60px;height:60px;object-fit:cover;border-radius:8px;border:1px solid #d1d5db;"
         alt="Agen">`;
}

// ---------- Properties ----------
async function loadProperties() {
  const res = await fetch(API);
  const list = await res.json();
  renderTable(list);
  updateStats(list);
}

function updateStats(list) {
  const total = list.length;
  const jual = list.filter(p => p.transaction === 'Jual').length;
  const sewa = list.filter(p => p.transaction === 'Sewa').length;
  statTotal.textContent = total;
  statJual.textContent = jual;
  statSewa.textContent = sewa;
}

function escapeHtml(t) {
  if (!t) return '';
  const d = document.createElement('div');
  d.textContent = t;
  return d.innerHTML;
}

function renderTable(list) {
  tableBody.innerHTML = '';
  if (list.length === 0) {
    tableBody.innerHTML = '<tr><td colspan="8" class="empty-state">Belum ada properti.</td></tr>';
    return;
  }
  list.forEach(p => {
    const firstImage = (Array.isArray(p.images) && p.images[0]) || p.image || '';
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${escapeHtml(p.id)}</td>
      <td><img class="thumb" src="${escapeHtml(firstImage)}" onerror="this.style.display='none'" alt=""></td>
      <td><strong>${escapeHtml(p.title)}</strong></td>
      <td>${escapeHtml(p.location)}</td>
      <td><span class="badge">${escapeHtml(p.type)}</span></td>
      <td><span class="badge ${p.transaction === 'Jual' ? 'badge-jual' : 'badge-sewa'}">
        ${escapeHtml(p.transaction)}
      </span></td>
      <td><strong>${escapeHtml(p.price)}</strong></td>
      <td class="actions-cell">
        <button class="btn btn-outline btn-sm" onclick="editProp(${p.id})">Edit</button>
        <button class="btn btn-danger btn-sm" onclick="deleteProp(${p.id})">Hapus</button>
      </td>
    `;
    tableBody.appendChild(tr);
  });
}

async function editProp(id) {
  const res = await fetch(`${API}/${id}`);
  const p = await res.json();
  editingId = p.id;
  modalTitle.textContent = 'Edit Properti';

  document.getElementById('prop-id').value = p.id;
  document.getElementById('f-title').value = p.title || '';
  document.getElementById('f-type').value = p.type || '';
  document.getElementById('f-transaction').value = p.transaction || '';
  document.getElementById('f-price').value = p.price || '';
  document.getElementById('f-location').value = p.location || '';
  document.getElementById('f-address').value = p.address || '';
  document.getElementById('f-land').value = p.land_size && p.land_size !== '-'
    ? p.land_size.replace(' m²', '') : '';
  document.getElementById('f-building').value = p.building_size && p.building_size !== '-'
    ? p.building_size.replace(' m²', '') : '';
  document.getElementById('f-bedrooms').value = p.bedrooms || 0;
  document.getElementById('f-bathrooms').value = p.bathrooms || 0;
  document.getElementById('f-carports').value = p.carports || 0;
  document.getElementById('f-certificate').value = p.certificate || '';
  document.getElementById('f-description').value = p.description || '';
  document.getElementById('f-features').value = Array.isArray(p.features)
    ? p.features.join(', ') : '';
  document.getElementById('f-agent-name').value = p.agent_name || '';
  document.getElementById('f-agent-phone').value = p.agent_phone || '';
  document.getElementById('f-agent-agency').value = p.agent_agency || '';
  document.getElementById('f-agent-image').value = '';

  agentImageData = p.agent_image || null;
  agentImagePreview.innerHTML = agentImageData
    ? `<img src="${agentImageData}" style="width:60px;height:60px;object-fit:cover;border-radius:8px;border:1px solid #d1d5db;" alt="Agen">`
    : '';

  selectedImages = [];
  const existing = Array.isArray(p.images) ? p.images : (p.image ? [p.image] : []);
  existing.forEach(src => selectedImages.push({ name: 'gambar.jpg', data: src }));
  renderImagePreviews();

  saveError.style.display = 'none';
  modal.classList.add('open');
}

function openAddModal() {
  editingId = null;
  modalTitle.textContent = 'Tambah Properti';
  propertyForm.reset();
  document.getElementById('prop-id').value = '';
  selectedImages = [];
  agentImageData = null;
  agentImagePreview.innerHTML = '';
  renderImagePreviews();
  saveError.style.display = 'none';
  modal.classList.add('open');
}

async function deleteProp(id) {
  if (!confirm('Yakin ingin menghapus properti ini? Data tidak dapat dikembalikan.')) return;
  const res = await fetch(`${API}/${id}`, {
    method: 'DELETE',
    headers: { 'Authorization': 'Bearer ' + currentToken }
  });
  if (res.ok) {
    loadProperties();
  } else {
    alert('Gagal menghapus. Pastikan masih login.');
  }
}

// ---------- Modal events ----------
modalClose.onclick = () => modal.classList.remove('open');
btnCancel.onclick = () => modal.classList.remove('open');
modal.onclick = (e) => { if (e.target === modal) modal.classList.remove('open'); };
fImages.onchange = handleImageSelect;
fAgentImage.onchange = handleAgentImageSelect;
btnSave.onclick = () => propertyForm.requestSubmit();

// ---------- Save property ----------
propertyForm.onsubmit = async (e) => {
  e.preventDefault();
  saveError.style.display = 'none';

  const features = document.getElementById('f-features').value
    .split(',').map(s => s.trim()).filter(Boolean);
  const imagesData = selectedImages.map(img => img.data);

  const body = {
    title: document.getElementById('f-title').value,
    type: document.getElementById('f-type').value,
    transaction: document.getElementById('f-transaction').value,
    price: document.getElementById('f-price').value,
    location: document.getElementById('f-location').value,
    address: document.getElementById('f-address').value,
    lat: parseFloat(document.getElementById('f-lat').value || '-6.2088') || -6.2088,
    lng: parseFloat(document.getElementById('f-lng').value || '106.8456') || 106.8456,
    bedrooms: Number(document.getElementById('f-bedrooms').value) || 0,
    bathrooms: Number(document.getElementById('f-bathrooms').value) || 0,
    carports: Number(document.getElementById('f-carports').value) || 0,
    land_size: document.getElementById('f-land').value
      ? document.getElementById('f-land').value + ' m²' : '-',
    building_size: document.getElementById('f-building').value
      ? document.getElementById('f-building').value + ' m²' : '-',
    certificate: document.getElementById('f-certificate').value || '-',
    images: imagesData,
    image: imagesData[0] || '',
    description: document.getElementById('f-description').value || '',
    features,
    agent_name: document.getElementById('f-agent-name').value || '',
    agent_phone: document.getElementById('f-agent-phone').value || '',
    agent_agency: document.getElementById('f-agent-agency').value || '',
    agent_image: agentImageData || ''
  };

  const url = editingId ? `${API}/${editingId}` : API;
  const method = editingId ? 'PUT' : 'POST';

  const res = await fetch(url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + currentToken
    },
    body: JSON.stringify(body)
  });

  if (res.ok) {
    modal.classList.remove('open');
    loadProperties();
  } else {
    saveError.textContent = 'Gagal menyimpan. Pastikan masih login.';
    saveError.style.display = 'block';
  }
};

// ---------- Global functions ----------
window.editProp = editProp;
window.deleteProp = deleteProp;
window.openAddModal = openAddModal;
window.removeImage = removeImage;

// Start
init();
  
