// Shared localStorage helpers used across all pages

export function getUser() {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null');
  } catch (err) {
    return null;
  }
}

export function getProducts() {
  try {
    return JSON.parse(localStorage.getItem('products') || '[]');
  } catch (err) {
    return [];
  }
}

export function saveProducts(products) {
  try {
    localStorage.setItem('products', JSON.stringify(products));
  } catch (err) {
    console.warn('Unable to save products', err);
  }
}

export function getLostFoundItems() {
  try {
    return JSON.parse(localStorage.getItem('lostFoundItems') || '[]');
  } catch (err) {
    return [];
  }
}

export function saveLostFoundItems(items) {
  try {
    localStorage.setItem('lostFoundItems', JSON.stringify(items));
  } catch (err) {
    console.warn('Unable to save lost & found items', err);
  }
}

export function doLogout(navigate) {
  localStorage.removeItem('user');
  navigate('/');
}

// API helpers
const API_BASE = 'http://localhost:5001/api';

export async function fetchProducts() {
  try {
    const res = await fetch(`${API_BASE}/products`);
    if (!res.ok) throw new Error('Failed to fetch products');
    return await res.json();
  } catch (err) {
    console.error('Error fetching products:', err);
    return [];
  }
}

export async function uploadProduct(formData) {
  try {
    const res = await fetch(`${API_BASE}/products`, {
      method: 'POST',
      body: formData
    });
    if (!res.ok) throw new Error('Failed to upload product');
    return await res.json();
  } catch (err) {
    console.error('Error uploading product:', err);
    throw err;
  }
}

export async function fetchLostFound() {
  try {
    const res = await fetch(`${API_BASE}/lostfound`);
    if (!res.ok) throw new Error('Failed to fetch lost/found items');
    return await res.json();
  } catch (err) {
    console.error('Error fetching lost/found:', err);
    return [];
  }
}

export async function postLostFound(formData) {
  try {
    const res = await fetch(`${API_BASE}/lostfound`, {
      method: 'POST',
      body: formData
    });
    if (!res.ok) throw new Error('Failed to post lost/found item');
    return await res.json();
  } catch (err) {
    console.error('Error posting lost/found:', err);
    throw err;
  }
}
