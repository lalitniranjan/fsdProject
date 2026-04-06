import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ToastContainer, { showToast } from '../components/ToastContainer';
import { getUser, getProducts, saveProducts } from '../utils';
import '../styles/upload.css';

export default function Upload() {
  const navigate = useNavigate();
  const user = getUser();

  const [uploadedImageBase64, setUploadedImageBase64] = useState('');
  const [imgPreviewSrc, setImgPreviewSrc] = useState('');
  const [imgAreaBorder, setImgAreaBorder] = useState('');
  const [myListings, setMyListings] = useState([]);

  // Form state
  const [itemName, setItemName] = useState('');
  const [itemPrice, setItemPrice] = useState('');
  const [itemDesc, setItemDesc] = useState('');
  const [itemCategory, setItemCategory] = useState('');
  const [itemCollege, setItemCollege] = useState(user?.college || '');
  const [itemLocation, setItemLocation] = useState('');
  const [itemSeller, setItemSeller] = useState(user?.name || '');
  const [itemContact, setItemContact] = useState('');

  useEffect(() => {
    renderMyListings();
  }, []);

  function renderMyListings() {
    if (!user) { setMyListings(null); return; }
    const all = getProducts();
    const mine = all.filter(p => p.ownerEmail === user.email);
    setMyListings(mine);
  }

  function previewImage(file) {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast('Image too large! Max 5MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = function (e) {
      setUploadedImageBase64(e.target.result);
      setImgPreviewSrc(e.target.result);
      setImgAreaBorder('#547792');
    };
    reader.readAsDataURL(file);
  }

  function toggleMyStatus(productId) {
    const all = getProducts();
    for (let i = 0; i < all.length; i++) {
      if (all[i].id === productId) {
        all[i].status = all[i].status === 'sold' ? 'available' : 'sold';
        const msg = all[i].status === 'sold' ? 'Marked as sold!' : 'Marked as available again.';
        saveProducts(all);
        showToast(msg, 'success');
        renderMyListings();
        return;
      }
    }
  }

  function deleteMyProduct(productId) {
    if (!window.confirm('Delete this listing?')) return;
    const all = getProducts();
    saveProducts(all.filter(p => p.id !== productId));
    showToast('Listing deleted.', 'success');
    renderMyListings();
  }

  async function submitProduct() {
    const name = itemName.trim();
    const price = itemPrice.trim();
    const desc = itemDesc.trim();
    const category = itemCategory;
    const college = itemCollege;
    const location = itemLocation.trim();
    const seller = itemSeller.trim();
    const contact = itemContact.trim();

    if (!name || !price || !category || !college || !location || !seller || !contact) {
      showToast('Please fill in all required fields.', 'error');
      return;
    }
    if (isNaN(price) || Number(price) < 0) {
      showToast('Enter a valid price.', 'error');
      return;
    }
    if (contact.length < 10 || isNaN(contact)) {
      showToast('Enter a valid 10-digit contact number.', 'error');
      return;
    }

    const ownerEmail = user ? user.email : 'guest';
    const newItem = { name, price: Number(price), description: desc, category, college, location, seller, contact, image: uploadedImageBase64, ownerEmail, status: 'available' };

    try {
      const response = await fetch('http://localhost:5001/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newItem),
      });
      if (!response.ok) throw new Error('Server error ' + response.status);
      const savedItem = await response.json();
      showToast('Listing posted successfully! 🎉', 'success');
      const all = getProducts();
      all.unshift({ id: savedItem._id || Date.now().toString(), name: savedItem.name, price: savedItem.price, desc: savedItem.description, category: savedItem.category, college: savedItem.college, location: savedItem.location, seller: savedItem.seller, contact: savedItem.contact, image: savedItem.image, ownerEmail: savedItem.ownerEmail, status: savedItem.status, date: new Date().toLocaleDateString() });
      saveProducts(all);
    } catch (error) {
      console.warn('Backend unavailable, storing locally:', error);
      showToast('Saved locally (backend offline).', 'warning');
      const all = getProducts();
      all.unshift({ id: Date.now().toString(), name, price, desc, category, college, location, seller, contact, image: uploadedImageBase64, ownerEmail, status: 'available', date: new Date().toLocaleDateString() });
      saveProducts(all);
    }

    // Reset form
    setItemName(''); setItemPrice(''); setItemDesc(''); setItemCategory('');
    setItemLocation(''); setItemContact('');
    setImgPreviewSrc(''); setUploadedImageBase64(''); setImgAreaBorder('');
    renderMyListings();

    setTimeout(() => navigate('/'), 1200);
  }

  return (
    <>
      <ToastContainer />
      <Navbar />

      <div className="upload-page">
        <div className="upload-page-inner">

          {/* Welcome */}
          <div className="welcome-section">
            <h2>Welcome, <span className="welcome-name" id="welcome-name">{user ? user.name : 'Student'}</span> 👋</h2>
            <p>Manage and upload your products from here.</p>
          </div>

          {/* My Listings */}
          <div className="my-listings-section">
            <h3>📋 My Listings</h3>
            <div className="my-product-grid" id="my-product-grid">
              {!user ? (
                <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--muted)', fontSize: '0.9rem' }}>
                  Please <a href="/login" style={{ color: 'var(--navy)', fontWeight: 600 }}>sign in</a> to see your listings.
                </div>
              ) : !myListings || myListings.length === 0 ? (
                <div className="empty-state" style={{ padding: '40px 0' }}>
                  <div className="empty-icon">📦</div>
                  <p>You haven't listed anything yet.</p>
                </div>
              ) : myListings.map(p => {
                const isSold = p.status === 'sold';
                return (
                  <div key={p.id} className="my-product-card">
                    <div className="my-card-name">{p.name || p.title || 'Item'}</div>
                    <div className="my-card-price">₹{p.price}</div>
                    <div className={`my-card-status ${isSold ? 'status-sold' : 'status-available'}`}>{isSold ? 'Sold' : 'Available'}</div>
                    <div className="my-card-actions">
                      {isSold
                        ? <button className="btn-mark-available" onClick={() => toggleMyStatus(p.id)}>✅ Mark Available</button>
                        : <button className="btn-mark-sold" onClick={() => toggleMyStatus(p.id)}>🏷️ Mark as Sold</button>}
                      <button className="btn-delete-my" onClick={() => deleteMyProduct(p.id)}>🗑 Delete</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Upload Form */}
          <div className="upload-container">
            <div className="upload-header">
              <h1>📦 Post a Listing</h1>
              <p>Fill in the details below. Your item will appear on the dashboard instantly.</p>
            </div>

            <div className="form-group">
              <label className="form-label">Product Image</label>
              <div className="img-upload-area" id="img-area" style={imgAreaBorder ? { borderColor: imgAreaBorder } : {}}>
                <input type="file" id="img-input" accept="image/*" onChange={e => previewImage(e.target.files[0])} />
                <div className="upload-icon">🖼️</div>
                <p><strong>Click to upload</strong> or drag and drop</p>
                <p style={{ fontSize: '0.78rem', marginTop: '4px' }}>JPG, PNG, WEBP (max 5MB)</p>
              </div>
              {imgPreviewSrc && <img className="img-preview" id="img-preview" src={imgPreviewSrc} alt="Preview" style={{ display: 'block' }} />}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="item-name">Product Name *</label>
                <input type="text" className="form-input" id="item-name" placeholder="e.g. Calculus Textbook" value={itemName} onChange={e => setItemName(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="item-price">Price (₹) *</label>
                <input type="number" className="form-input" id="item-price" placeholder="e.g. 250" min="0" value={itemPrice} onChange={e => setItemPrice(e.target.value)} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="item-desc">Description</label>
              <textarea className="form-textarea" id="item-desc" placeholder="Describe the item — condition, edition, colour, extras…" value={itemDesc} onChange={e => setItemDesc(e.target.value)}></textarea>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="item-category">Category *</label>
                <select className="form-select" id="item-category" value={itemCategory} onChange={e => setItemCategory(e.target.value)}>
                  <option value="">— Select Category —</option>
                  <option>Books</option>
                  <option>Electronics</option>
                  <option>Stationery</option>
                  <option>Bags</option>
                  <option>Clothing</option>
                  <option>Other</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="item-college">College *</label>
                <select className="form-select" id="item-college" value={itemCollege} onChange={e => setItemCollege(e.target.value)}>
                  <option value="">— Select College —</option>
                  <option>SKIT Jaipur</option>
                  <option>MNIT Jaipur</option>
                  <option>VGU Jaipur</option>
                  <option>VJNU Jaipur</option>
                  <option>SGVU Jaipur</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="item-location">Location / Block *</label>
              <input type="text" className="form-input" id="item-location" placeholder="e.g. Hostel Block A, Library, Gate 2" value={itemLocation} onChange={e => setItemLocation(e.target.value)} />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="item-seller">Your Name *</label>
                <input type="text" className="form-input" id="item-seller" placeholder="Your name" value={itemSeller} onChange={e => setItemSeller(e.target.value)} readOnly={!!user} />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="item-contact">Contact Number *</label>
                <input type="text" className="form-input" id="item-contact" placeholder="e.g. 9876543210" maxLength="10" value={itemContact} onChange={e => setItemContact(e.target.value)} />
              </div>
            </div>

            <button className="btn-submit-upload" onClick={submitProduct}>🚀 Submit Listing</button>
          </div>

        </div>
      </div>

      <Footer />
    </>
  );
}
