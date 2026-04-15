/* ShopCloud — Frontend App */
const API = '/api/products';

// ── State ─────────────────────────────────────────────────────────
let allProducts = [];
let deleteTargetId = null;

// ── DOM refs ──────────────────────────────────────────────────────
const grid          = document.getElementById('productGrid');
const loader        = document.getElementById('loader');
const emptyState    = document.getElementById('emptyState');
const searchInput   = document.getElementById('searchInput');
const statusBadge   = document.getElementById('statusBadge');
const countBadge    = document.getElementById('productCountBadge');
const toast         = document.getElementById('toast');

// Modal
const modal         = document.getElementById('modal');
const modalTitle    = document.getElementById('modalTitle');
const form          = document.getElementById('productForm');
const openModalBtn  = document.getElementById('openModalBtn');
const closeModalBtn = document.getElementById('closeModalBtn');
const cancelBtn     = document.getElementById('cancelBtn');
const submitBtn     = document.getElementById('submitBtn');
const editId        = document.getElementById('editProductId');

// Delete modal
const deleteModal   = document.getElementById('deleteModal');
const closeDeleteBtn   = document.getElementById('closeDeleteBtn');
const cancelDeleteBtn  = document.getElementById('cancelDeleteBtn');
const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');

// Form fields
const pName     = document.getElementById('pName');
const pCategory = document.getElementById('pCategory');
const pPrice    = document.getElementById('pPrice');
const pQuantity = document.getElementById('pQuantity');
const pImage    = document.getElementById('pImage');
const pDesc     = document.getElementById('pDesc');

// Seed btn
const seedBtn = document.getElementById('seedBtn');

// ── Toast ─────────────────────────────────────────────────────────
let toastTimer;
function showToast(msg, type = 'default') {
  clearTimeout(toastTimer);
  toast.textContent = msg;
  toast.className = `toast ${type} show`;
  toastTimer = setTimeout(() => { toast.classList.remove('show'); }, 3200);
}

// ── Health check ─────────────────────────────────────────────────
async function checkHealth() {
  try {
    const res = await fetch('/health');
    const data = await res.json();
    const healthy = data.status === 'healthy';
    statusBadge.innerHTML = `<span class="dot"></span> ${healthy ? 'Healthy' : 'Degraded'}`;
    statusBadge.className = `badge ${healthy ? 'healthy' : 'error'}`;
  } catch {
    statusBadge.innerHTML = `<span class="dot"></span> Offline`;
    statusBadge.className = 'badge error';
  }
}

// ── Fetch products ────────────────────────────────────────────────
async function loadProducts(search = '') {
  loader.classList.remove('hidden');
  grid.innerHTML = '';
  emptyState.classList.add('hidden');
  try {
    const url = search ? `${API}?search=${encodeURIComponent(search)}` : API;
    const res = await fetch(url);
    const json = await res.json();
    if (!json.success) throw new Error(json.message);
    allProducts = json.data;
    renderProducts(allProducts);
    countBadge.textContent = `${json.total} product${json.total !== 1 ? 's' : ''}`;
  } catch (err) {
    showToast('Failed to load products: ' + err.message, 'error');
  } finally {
    loader.classList.add('hidden');
  }
}

// ── Render ────────────────────────────────────────────────────────
function renderProducts(products) {
  if (!products.length) { emptyState.classList.remove('hidden'); return; }
  grid.innerHTML = products.map((p, i) => cardHTML(p, i)).join('');
}

function cardHTML(p, i) {
  const stock = p.quantity > 0
    ? `<span class="card-stock in-stock">✓ In Stock (${p.quantity})</span>`
    : `<span class="card-stock out-stock">✗ Out of Stock</span>`;
  const img = p.imageUrl || 'https://placehold.co/400x300/1a1a24/9090aa?text=No+Image';
  return `
  <div class="product-card" style="animation-delay:${i * 0.05}s">
    <div class="card-img-wrap">
      <img src="${escHtml(img)}" alt="${escHtml(p.name)}" loading="lazy"
           onerror="this.src='https://placehold.co/400x300/1a1a24/9090aa?text=No+Image'" />
    </div>
    <div class="card-body">
      <div class="card-category">${escHtml(p.category || 'General')}</div>
      <div class="card-name">${escHtml(p.name)}</div>
      ${p.description ? `<div class="card-desc">${escHtml(p.description)}</div>` : ''}
      <div class="card-meta">
        <div class="card-price"><span class="currency">₹</span>${Number(p.price).toLocaleString('en-IN')}</div>
        ${stock}
      </div>
    </div>
    <div class="card-actions">
      <button class="btn btn-edit" onclick="openEditModal('${p._id}')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
        Edit
      </button>
      <button class="btn btn-delete" onclick="openDeleteModal('${p._id}')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
        Delete
      </button>
    </div>
  </div>`;
}

function escHtml(str) {
  return String(str || '')
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}

// ── Add / Edit Modal ──────────────────────────────────────────────
function openAddModal() {
  editId.value = '';
  form.reset();
  modalTitle.textContent = 'Add Product';
  submitBtn.textContent = 'Add Product';
  modal.classList.remove('hidden');
  pName.focus();
}

function openEditModal(id) {
  const product = allProducts.find(p => p._id === id);
  if (!product) return;
  editId.value = id;
  pName.value = product.name || '';
  pCategory.value = product.category || '';
  pPrice.value = product.price ?? '';
  pQuantity.value = product.quantity ?? '';
  pImage.value = product.imageUrl || '';
  pDesc.value = product.description || '';
  modalTitle.textContent = 'Edit Product';
  submitBtn.textContent = 'Save Changes';
  modal.classList.remove('hidden');
  pName.focus();
}

function closeModal() {
  modal.classList.add('hidden');
  form.reset();
}

// ── Submit (create / update) ──────────────────────────────────────
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  submitBtn.disabled = true;
  submitBtn.textContent = 'Saving…';

  const payload = {
    name: pName.value.trim(),
    category: pCategory.value.trim() || 'General',
    price: parseFloat(pPrice.value),
    quantity: parseInt(pQuantity.value, 10),
    imageUrl: pImage.value.trim(),
    description: pDesc.value.trim(),
  };

  const id = editId.value;
  const url = id ? `${API}/${id}` : API;
  const method = id ? 'PUT' : 'POST';

  try {
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.message);
    showToast(id ? 'Product updated!' : 'Product added!', 'success');
    closeModal();
    loadProducts();
  } catch (err) {
    showToast('Error: ' + err.message, 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = id ? 'Save Changes' : 'Add Product';
  }
});

// ── Delete Modal ──────────────────────────────────────────────────
function openDeleteModal(id) {
  deleteTargetId = id;
  deleteModal.classList.remove('hidden');
}
function closeDeleteModal() {
  deleteTargetId = null;
  deleteModal.classList.add('hidden');
}

confirmDeleteBtn.addEventListener('click', async () => {
  if (!deleteTargetId) return;
  confirmDeleteBtn.disabled = true;
  try {
    const res = await fetch(`${API}/${deleteTargetId}`, { method: 'DELETE' });
    const json = await res.json();
    if (!json.success) throw new Error(json.message);
    showToast('Product deleted.', 'success');
    closeDeleteModal();
    loadProducts();
  } catch (err) {
    showToast('Error: ' + err.message, 'error');
  } finally {
    confirmDeleteBtn.disabled = false;
  }
});

// ── Seed ──────────────────────────────────────────────────────────
seedBtn.addEventListener('click', async () => {
  seedBtn.disabled = true;
  seedBtn.textContent = 'Seeding…';
  try {
    const res = await fetch(`${API}/seed/run`, { method: 'POST' });
    const json = await res.json();
    if (!json.success) throw new Error(json.message);
    showToast(json.message, 'success');
    loadProducts();
  } catch (err) {
    showToast('Seed failed: ' + err.message, 'error');
  } finally {
    seedBtn.disabled = false;
    seedBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg> Seed`;
  }
});

// ── Event listeners ───────────────────────────────────────────────
openModalBtn.addEventListener('click', openAddModal);
closeModalBtn.addEventListener('click', closeModal);
cancelBtn.addEventListener('click', closeModal);
closeDeleteBtn.addEventListener('click', closeDeleteModal);
cancelDeleteBtn.addEventListener('click', closeDeleteModal);
modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
deleteModal.addEventListener('click', (e) => { if (e.target === deleteModal) closeDeleteModal(); });

let searchTimer;
searchInput.addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => loadProducts(searchInput.value), 350);
});

// ── Init ──────────────────────────────────────────────────────────
checkHealth();
loadProducts();
setInterval(checkHealth, 30000);
