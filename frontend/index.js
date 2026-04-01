//  State & localStorage Helpers 
let allProducts = [];
let activeCat = '';

function getUser() {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null');
  } catch (err) {
    return null;
  }
}

function getProducts() {
  try {
    return JSON.parse(localStorage.getItem('products') || '[]');
  } catch (err) {
    return [];
  }
}

function saveProducts(products) {
  try {
    localStorage.setItem('products', JSON.stringify(products));
  } catch (err) {
    console.warn('Unable to save products', err);
  }
}


   //  API — Fetch Products from Backend, merge with localStorage fallback
  
async function getProductsFromAPI() {
  try {
    const res = await fetch('http://localhost:5001/api/products');
    if (!res.ok) throw new Error(`Server returned ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data)) throw new Error('Invalid product data');

    const localProducts = getProducts();
    const backendIds = new Set(data.map(p => p._id || p.id || ''));
    const mergedProducts = [...data];

    localProducts.forEach(local => {
      const localId = local.id || local._id || '';
      if (!localId || !backendIds.has(localId)) {
        mergedProducts.push(local);
      }
    });

    allProducts = mergedProducts;
  } catch (err) {
    console.warn('Error fetching products from backend, using localStorage:', err);
    allProducts = getProducts();
  }

  renderGrid();

  const stat = document.getElementById('stat-count');
  const count = document.getElementById('product-count');
  if (stat) stat.textContent = allProducts.filter(p => (p.status || 'available') !== 'sold').length;
  if (count) count.textContent = allProducts.length;
}

/* --------------------------------------------------------------------------
   3. Filtering & Sorting — search, college filter, category, sold last
   -------------------------------------------------------------------------- */
function getFiltered() {
  const q = document.getElementById('bs-search')?.value.toLowerCase() || '';
  const col = document.getElementById('bs-college')?.value || '';

  return allProducts.filter(p => {
    const title = (p.title || p.name || '').toLowerCase();
    const desc = (p.desc || p.description || '').toLowerCase();
    return (
      (!q || title.includes(q) || desc.includes(q)) &&
      (!col || p.college === col) &&
      (!activeCat || p.category === activeCat)
    );
  });
}

function sortByStatus(arr) {
  const available = arr.filter(p => p.status !== 'sold');
  const sold = arr.filter(p => p.status === 'sold');
  return [...available, ...sold];
}

/* --------------------------------------------------------------------------
   4. Category Selection — highlights active category button
   -------------------------------------------------------------------------- */
function setCat(cat, btn) {
  activeCat = cat;
  document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderGrid();
}

function catEmoji(cat) {
  const map = { Books: '📚', Electronics: '🎧', Stationery: '🖊️', Bags: '🎒', Clothing: '👕' };
  return map[cat] || '📦';
}

/* --------------------------------------------------------------------------
   5. Render Product Grid — builds HTML cards from filtered product list
   -------------------------------------------------------------------------- */
function renderGrid() {
  const grid = document.getElementById('product-grid');
  if (!grid) return;

  const filtered = getFiltered();
  const list = sortByStatus(filtered);

  if (list.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🔍</div>
        <h3>No products found</h3>
        <p>Try a different search or category.</p>
      </div>`;
    return;
  }

  let html = '';
  list.forEach(p => {
    const title = p.title || p.name || 'Untitled';
    const isSold = p.status === 'sold';
    const img = p.image
      ? `<img class="card-img" src="${p.image}" alt="${title}" />`
      : `<div class="card-img-placeholder">${catEmoji(p.category)}</div>`;

    html += `
      <div class="product-card${isSold ? ' card-sold' : ''}" onclick="openModal('${p._id || p.id || ''}')">
        ${isSold ? '<div class="badge-sold">SOLD</div>' : ''}
        <div class="badge-cat">${p.category || 'Other'}</div>
        ${isSold ? '<div class="card-sold-overlay"></div>' : ''}
        ${img}
        <div class="card-body">
          <div class="card-top">
            <div class="card-name">${title}</div>
            <div class="card-price">₹${p.price}</div>
          </div>
          <div class="card-meta">
            <span>🎓 ${p.college || ''}</span>
            <span>📍 ${p.location || ''}</span>
          </div>
        </div>
      </div>`;
  });

  grid.innerHTML = html;

  const count = document.getElementById('product-count');
  if (count) count.textContent = list.length;
}

/* --------------------------------------------------------------------------
   6. Product Modal — opens detail view overlay for a selected product
   -------------------------------------------------------------------------- */
function openModal(id) {
  const p = allProducts.find(x => x._id === id || x.id === id);
  if (!p) return;
  const title = p.title || p.name || 'Untitled';
  const description = p.desc || p.description || '—';

  document.getElementById('modal-img-wrap').innerHTML = p.image
    ? `<img class="modal-img" src="${p.image}" alt="${title}" />`
    : `<div class="modal-img-placeholder">${catEmoji(p.category)}</div>`;

  document.getElementById('modal-name').textContent = title;
  document.getElementById('modal-price').textContent = '₹' + p.price;
  document.getElementById('modal-desc').textContent = description;
  document.getElementById('modal-college').textContent = p.college || '—';
  document.getElementById('modal-location').textContent = p.location || '—';
  document.getElementById('modal-seller').textContent = p.seller || '—';
  document.getElementById('modal-contact').textContent = p.contact || '—';
  document.getElementById('modal-category').textContent = p.category || '—';

  document.getElementById('product-modal').classList.add('open');
}

function closeModal() {
  document.getElementById('product-modal').classList.remove('open');
}

/* --------------------------------------------------------------------------
   7. Navbar — shows username + logout dropdown or Sign In button
   -------------------------------------------------------------------------- */
function updateNavbar() {
  const navAuth = document.getElementById('nav-auth');
  if (!navAuth) return;

  const user = getUser();

  if (user) {
    navAuth.innerHTML = `
      <div class="nav-user-wrap">
        <div class="nav-username">
          <div class="avatar">${user.name.charAt(0).toUpperCase()}</div>
          ${user.name}
        </div>
        <div class="nav-dropdown">
          <button class="nav-dropdown-item logout" onclick="doLogout()">🚪 Logout</button>
        </div>
      </div>`;
  } else {
    navAuth.innerHTML = `<a href="login.html" class="nav-btn">Sign In</a>`;
  }
}

function doLogout() {
  localStorage.removeItem('user');
  window.location.href = 'index.html';
}

/* --------------------------------------------------------------------------
   8. Toast Notifications
   -------------------------------------------------------------------------- */
function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => toast.remove(), 3200);
}

/* --------------------------------------------------------------------------
   9. Loading Screen — fades out after initial page render
   -------------------------------------------------------------------------- */
function hideLoading() {
  const screen = document.getElementById('loading-screen');
  if (screen) {
    setTimeout(() => {
      screen.style.display = 'none';
    }, 500);
  }
}

/* --------------------------------------------------------------------------
   10. Typing Animation — cycles through hero headline phrases
   -------------------------------------------------------------------------- */
function initTyping() {
  const el = document.getElementById('typing-text');
  if (!el) return;

  const words = ['Buy & Sell on Campus', 'Find What You Need'];
  let wordIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  function type() {
    const current = words[wordIndex];
    el.textContent = current.substring(0, charIndex);

    if (!isDeleting) {
      if (charIndex < current.length) {
        charIndex++;
        setTimeout(type, 100);
      } else {
        isDeleting = true;
        setTimeout(type, 1800);
      }
    } else {
      if (charIndex > 0) {
        charIndex--;
        setTimeout(type, 40);
      } else {
        isDeleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        setTimeout(type, 500);
      }
    }
  }

  type();
}

/* --------------------------------------------------------------------------
   11. DOMContentLoaded Init
   -------------------------------------------------------------------------- */
window.addEventListener('DOMContentLoaded', () => {
  hideLoading();
  updateNavbar();
  getProductsFromAPI();
  initTyping();

  // Close modal on backdrop click
  const modal = document.getElementById('product-modal');
  if (modal) {
    modal.addEventListener('click', e => {
      if (e.target === modal) closeModal();
    });
  }

  // Hamburger menu toggle
  const ham = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');
  if (ham && navLinks) {
    ham.addEventListener('click', () => navLinks.classList.toggle('open'));
  }
});
