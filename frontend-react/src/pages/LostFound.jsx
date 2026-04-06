import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ToastContainer, { showToast } from '../components/ToastContainer';
import { getUser, getLostFoundItems, saveLostFoundItems } from '../utils';
import '../styles/lost-found.css';

async function fetchLostFoundItems() {
  try {
    const res = await fetch('http://localhost:5001/api/lostfound');
    if (!res.ok) throw new Error(`Server returned ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('Error fetching lost & found from backend, using localStorage:', err);
    return getLostFoundItems();
  }
}

export default function LostFound() {
  const user = getUser();

  const [uploadedImageBase64, setUploadedImageBase64] = useState('');
  const [imgPreviewSrc, setImgPreviewSrc] = useState('');
  const [imgAreaBorder, setImgAreaBorder] = useState('');
  const [myReports, setMyReports] = useState([]);

  // Form state
  const [itemName, setItemName] = useState('');
  const [lostFoundType, setLostFoundType] = useState('');
  const [itemDesc, setItemDesc] = useState('');
  const [itemCategory, setItemCategory] = useState('');
  const [itemCollege, setItemCollege] = useState(user?.college || '');
  const [itemLocation, setItemLocation] = useState('');
  const [itemSeller, setItemSeller] = useState(user?.name || '');
  const [itemContact, setItemContact] = useState('');

  useEffect(() => {
    loadMyReports();
  }, []);

  async function loadMyReports() {
    if (!user) { setMyReports(null); return; }
    const all = await fetchLostFoundItems();
    const mine = all.filter(p => p.userEmail === user.email);
    setMyReports(mine);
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

  async function toggleReportStatus(itemId) {
    if (!user) return;
    try {
      const res = await fetch(`http://localhost:5001/api/lostfound/${itemId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userEmail: user.email })
      });
      if (!res.ok) throw new Error('Server error');
      showToast('Status updated!', 'success');
      loadMyReports();
    } catch (err) {
      console.warn('Backend unavailable:', err);
      showToast('Failed to update status.', 'error');
    }
  }

  async function deleteMyReport(itemId) {
    if (!window.confirm('Delete this report?')) return;
    try {
      const res = await fetch(`http://localhost:5001/api/lostfound/${itemId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userEmail: user.email })
      });
      if (!res.ok) throw new Error('Server error');
      showToast('Report deleted.', 'success');
      loadMyReports();
    } catch (err) {
      console.warn('Backend unavailable:', err);
      showToast('Failed to delete report.', 'error');
    }
  }

  function resetForm() {
    setItemName(''); setLostFoundType(''); setItemDesc(''); setItemCategory('');
    setItemCollege(user?.college || ''); setItemLocation(''); setItemContact('');
    setImgPreviewSrc(''); setUploadedImageBase64(''); setImgAreaBorder('');
  }

  async function submitProduct() {
    const name = itemName.trim();
    const type = lostFoundType;
    const desc = itemDesc.trim();
    const category = itemCategory;
    const college = itemCollege;
    const location = itemLocation.trim();
    const seller = itemSeller.trim();
    const contact = itemContact.trim();

    if (!name || !type || !category || !college || !location || !seller || !contact) {
      showToast('Please fill in all required fields.', 'error');
      return;
    }
    if (contact.length < 10 || isNaN(contact)) {
      showToast('Enter a valid 10-digit contact number.', 'error');
      return;
    }

    const userEmail = user ? user.email : 'guest';

    const formData = new FormData();
    formData.append('title', name);
    formData.append('type', type);
    formData.append('description', desc);
    formData.append('category', category);
    formData.append('college', college);
    formData.append('location', location);
    formData.append('contact', contact);
    formData.append('userEmail', userEmail);
    if (uploadedImageBase64) formData.append('image', uploadedImageBase64);

    try {
      const response = await fetch('http://localhost:5001/api/lostfound', { method: 'POST', body: formData });
      if (!response.ok) throw new Error('Server error ' + response.status);
      showToast('Report submitted successfully! 🎉', 'success');
      resetForm();
      loadMyReports();
      setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 400);
    } catch (error) {
      console.warn('Backend unavailable, storing locally:', error);
      showToast('Saved locally (backend offline).', 'warning');

      const newItem = {
        id: Date.now().toString(),
        title: name, type, description: desc, category, college, location, contact,
        image: uploadedImageBase64, userEmail, status: 'active',
        date: new Date().toLocaleDateString(),
      };
      const all = getLostFoundItems();
      all.unshift(newItem);
      saveLostFoundItems(all);
      resetForm();
      loadMyReports();
    }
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
            <p>Report lost or found items from here.</p>
          </div>

          {/* My Reports */}
          <div className="my-listings-section">
            <h3>📋 My Reports</h3>
            <div className="my-product-grid" id="my-product-grid">
              {!user ? (
                <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--muted)', fontSize: '0.9rem' }}>
                  Please <a href="/login" style={{ color: 'var(--navy)', fontWeight: 600 }}>sign in</a> to see your reports.
                </div>
              ) : !myReports || myReports.length === 0 ? (
                <div className="empty-state" style={{ padding: '40px 0' }}>
                  <div className="empty-icon">🔍</div>
                  <p>You haven't reported anything yet.</p>
                </div>
              ) : myReports.map(p => {
                const isResolved = p.status === 'resolved';
                const isLost = p.type === 'Lost';
                const id = p._id || p.id;
                return (
                  <div key={id} className="my-product-card">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                      <div className="my-card-name">{p.title || 'Item'}</div>
                      {isLost
                        ? <span className="lf-badge lf-badge-lost">Lost</span>
                        : <span className="lf-badge lf-badge-found">Found</span>}
                    </div>
                    <div className="my-card-price" style={{ fontSize: '0.8rem', color: 'var(--muted)', fontWeight: 500 }}>📍 {p.location || ''}</div>
                    <div className={`my-card-status ${isResolved ? 'status-sold' : 'status-available'}`}>{isResolved ? 'Resolved' : 'Active'}</div>
                    <div className="my-card-actions">
                      {isResolved
                        ? <button className="btn-mark-available" onClick={() => toggleReportStatus(id)}>↩️ Mark Active</button>
                        : <button className="btn-mark-sold" onClick={() => toggleReportStatus(id)}>✅ Mark Resolved</button>}
                      <button className="btn-delete-my" onClick={() => deleteMyReport(id)}>🗑 Delete</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Report Form */}
          <div className="upload-container">
            <div className="upload-header">
              <h1>📢 Report Lost or Found Item</h1>
              <p>Fill in the details below. Your report will be posted instantly.</p>
            </div>

            <div className="form-group">
              <label className="form-label">Item Image</label>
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
                <label className="form-label" htmlFor="item-name">Item Name *</label>
                <input type="text" className="form-input" id="item-name" placeholder="e.g. Blue Water Bottle" value={itemName} onChange={e => setItemName(e.target.value)} />
              </div>
              <div className="form-group lost-found-group">
                <label className="form-label">Lost or Found *</label>
                <div className="radio-options">
                  <label className="radio-option" htmlFor="item-lost">
                    <input type="radio" className="form-input" id="item-lost" name="lost-found" value="Lost" checked={lostFoundType === 'Lost'} onChange={e => setLostFoundType(e.target.value)} />
                    Lost
                  </label>
                  <label className="radio-option" htmlFor="item-found">
                    <input type="radio" className="form-input" id="item-found" name="lost-found" value="Found" checked={lostFoundType === 'Found'} onChange={e => setLostFoundType(e.target.value)} />
                    Found
                  </label>
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="item-desc">Description</label>
              <textarea className="form-textarea" id="item-desc" placeholder="Describe the item — color, brand, distinguishing features…" value={itemDesc} onChange={e => setItemDesc(e.target.value)}></textarea>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="item-category">Item Type *</label>
                <select className="form-select" id="item-category" value={itemCategory} onChange={e => setItemCategory(e.target.value)}>
                  <option value="">— Select Type —</option>
                  <option>Electronics</option>
                  <option>Books</option>
                  <option>Clothing</option>
                  <option>Accessories</option>
                  <option>Stationery</option>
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

            <button className="btn-submit-upload" onClick={submitProduct}>🚀 Submit Report</button>
          </div>

        </div>
      </div>

      <Footer />
    </>
  );
}
