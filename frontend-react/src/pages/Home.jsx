import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ToastContainer from '../components/ToastContainer';
import { getProducts, saveProducts, getLostFoundItems } from '../utils';
import '../styles/index.css';

/* --------------------------------------------------------------------------
   Helpers
   -------------------------------------------------------------------------- */
function catEmoji(cat) {
  const map = { Books: '📚', Electronics: '🎧', Stationery: '🖊️', Bags: '🎒', Clothing: '👕' };
  return map[cat] || '📦';
}

function sortByStatus(arr) {
  const available = arr.filter(p => p.status !== 'sold');
  const sold = arr.filter(p => p.status === 'sold');
  return [...available, ...sold];
}

/* --------------------------------------------------------------------------
   Home Page Component
   -------------------------------------------------------------------------- */
export default function Home() {
  const [allProducts, setAllProducts] = useState([]);
  const [activeCat, setActiveCat] = useState('');
  const [search, setSearch] = useState('');
  const [college, setCollege] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalProduct, setModalProduct] = useState(null);
  const [lfModalItem, setLfModalItem] = useState(null);
  const [lostItems, setLostItems] = useState([]);
  const [foundItems, setFoundItems] = useState([]);
  const [allLostFound, setAllLostFound] = useState([]);
  const [typingText, setTypingText] = useState('');
  const typingRef = useRef({ wordIndex: 0, charIndex: 0, isDeleting: false });

  /* ---- Typing animation ---- */
  useEffect(() => {
    const words = ['Trade  in Campus', 'Find What You Need'];
    let timeout;
    function type() {
      const { wordIndex, charIndex, isDeleting } = typingRef.current;
      const current = words[wordIndex];
      if (!isDeleting) {
        if (charIndex < current.length) {
          typingRef.current.charIndex++;
          setTypingText(current.substring(0, typingRef.current.charIndex));
          timeout = setTimeout(type, 100);
        } else {
          typingRef.current.isDeleting = true;
          timeout = setTimeout(type, 1800);
        }
      } else {
        if (charIndex > 0) {
          typingRef.current.charIndex--;
          setTypingText(current.substring(0, typingRef.current.charIndex));
          timeout = setTimeout(type, 40);
        } else {
          typingRef.current.isDeleting = false;
          typingRef.current.wordIndex = (wordIndex + 1) % words.length;
          timeout = setTimeout(type, 500);
        }
      }
    }
    timeout = setTimeout(type, 500);
    return () => clearTimeout(timeout);
  }, []);

  /* ---- Fetch products ---- */
  useEffect(() => {
    async function loadProducts() {
      try {
        const res = await fetch('http://localhost:5001/api/products');
        if (!res.ok) throw new Error(`Server returned ${res.status}`);
        const data = await res.json();
        if (!Array.isArray(data)) throw new Error('Invalid product data');
        const localProducts = getProducts();
        const backendIds = new Set(data.map(p => p._id || p.id || ''));
        const merged = [...data];
        localProducts.forEach(local => {
          const localId = local.id || local._id || '';
          if (!localId || !backendIds.has(localId)) merged.push(local);
        });
        setAllProducts(merged);
      } catch (err) {
        console.warn('Something went wrong', err);
        setAllProducts(getProducts());
      } finally {
        setLoading(false);
      }
    }
    loadProducts();

  }, []);

  /* ---- Load L&F items ---- */
  const loadLostFound = useCallback(async () => {
    try {
      const res = await fetch('http://localhost:5001/api/lostfound');
      if (!res.ok) throw new Error(`Server returned ${res.status}`);
      const data = await res.json();
      if (!Array.isArray(data)) throw new Error('Invalid lost found data');
      const localItems = getLostFoundItems();
      const backendIds = new Set(data.map(p => p._id || p.id || ''));
      const merged = [...data];
      localItems.forEach(local => {
        const localId = local.id || local._id || '';
        if (!localId || !backendIds.has(localId)) merged.push(local);
      });
      setAllLostFound(merged);
    } catch (err) {
      console.warn('Something went wrong', err);
      setAllLostFound(getLostFoundItems());
    }
  }, []);

  useEffect(() => {
    loadLostFound();
  }, [loadLostFound]);

  /* ---- Refetch on focus ---- */
  useEffect(() => {
    const handleFocus = () => loadLostFound();
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [loadLostFound]);

  /* ---- Update L&F previews ---- */
  useEffect(() => {
    const all = allLostFound.filter(i => i.status !== 'resolved');
    setLostItems(all.filter(i => i.type === 'Lost').slice(0, 4));
    setFoundItems(all.filter(i => i.type === 'Found').slice(0, 4));
  }, [allLostFound]);

  /* ---- Filtering ---- */
  function getFiltered() {
    const q = search.toLowerCase();
    return allProducts.filter(p => {
      const title = (p.title || p.name || '').toLowerCase();
      const desc = (p.desc || p.description || '').toLowerCase();
      return (
        (!q || title.includes(q) || desc.includes(q)) &&
        (!college || p.college === college) &&
        (!activeCat || p.category === activeCat)
      );
    });
  }

  const filteredList = sortByStatus(getFiltered());
  const activeCount = allProducts.filter(p => (p.status || 'available') !== 'sold').length + allLostFound.filter(i => i.status !== 'resolved').length;

  /* ---- LF cards builder ---- */
  function buildLFCards(items, type) {
    if (items.length === 0) {
      const icon = type === 'lost' ? '🔍' : '🎁';
      const msg = type === 'lost' ? 'No lost items reported.' : 'No found items reported.';
      return (
        <div className="lf-empty">
          <div style={{ fontSize: '2rem', marginBottom: '8px' }}>{icon}</div>
          <p>{msg}</p>
        </div>
      );
    }
    return items.map(p => {
      const badge = p.type === 'Lost'
        ? <span className="lf-badge lf-badge-lost">Lost</span>
        : <span className="lf-badge lf-badge-found">Found</span>;
      return (
        <div key={p.id || p._id} className="lf-preview-card" onClick={() => setLfModalItem(p)}>
          {p.image
            ? <img className="lf-preview-img" src={p.image} alt={p.name} />
            : <div className="lf-preview-img-placeholder">{catEmoji(p.category)}</div>}
          <div className="lf-preview-body">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <div className="lf-preview-name">{p.title || p.name || 'Item'}</div>
              {badge}
            </div>
            <div className="lf-preview-meta">📍 {p.location || ''} &nbsp;|&nbsp; 🎓 {p.college || ''}</div>
          </div>
        </div>
      );
    });
  }

  const allLF = allLostFound.filter(i => i.status !== 'resolved');

  return (
    <>
      {loading && (
        <div className="loading-screen" id="loading-screen">
          <div className="loader"></div>
          <div className="loading-text">Loading UniBaazar…</div>
        </div>
      )}

      <ToastContainer />
      <Navbar />

      {/* Hero */}
      <section className="hero">
        <div className="hero-blob blob1"></div>
        <div className="hero-blob blob2"></div>
        <div className="hero-blob blob3"></div>
        <div className="hero-content">
          <h1>
            <span className="typing-text" id="typing-text">{typingText}</span><br />
            <span className="highlight">With Zero Hassle</span>
          </h1>
          <p>Connect with students at your college. Buy, sell, or Report or Get items — fast and free.</p>
          <div className="hero-btns">
            <Link to="/upload" className="btn-primary">+ Sell an Item</Link>
            <Link to="/lost-found" className="btn-primary">+ Report Item</Link>
            <a href="#listings" className="btn-secondary">Browse Listings</a>
          </div>
          <div className="hero-stats">
            <div className="stat">
              <div className="stat-num" id="stat-count">{activeCount}</div>
              <div className="stat-label">Active Listings</div>
            </div>
            <div className="stat">
              <div className="stat-num">5</div>
              <div className="stat-label">Colleges</div>
            </div>
            <div className="stat">
              <div className="stat-num">Free</div>
              <div className="stat-label">Always</div>
            </div>
          </div>
        </div>
      </section>

      {/* Buy & Sell Listings */}
      <section className="section" id="listings">
        <div className="section-head">
          <h2> All Listings </h2>
          <p>Browse what are the items near you are on trade</p>
        </div>
        <div className="lf-section-head">
          <h2> 🛒Buy &amp; Sell</h2>
          <p>Buy or sell necessary items within campus</p>
        </div>
        <div className="search-filter-bar">
          <div className="filter-row">
            <div className="search-wrap">
              <span className="icon">🔍</span>
              <input
                type="text"
                className="search-input"
                id="bs-search"
                placeholder="Search products…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <select className="filter-select" id="bs-college" value={college} onChange={e => setCollege(e.target.value)}>
              <option value="">All Colleges</option>
              <option>SKIT Jaipur</option>
              <option>MNIT Jaipur</option>
              <option>VGU Jaipur</option>
              <option>VJNU Jaipur</option>
              <option>SGVU Jaipur</option>
            </select>
          </div>
          <div className="cat-btns">
            {[['', 'All'], ['Books', '📚 Books'], ['Electronics', '🎧 Electronics'], ['Stationery', '🖊️ Stationery'], ['Bags', '🎒 Bags'], ['Clothing', '👕 Clothing'], ['Other', '📦 Other']].map(([val, label]) => (
              <button key={val} className={`cat-btn${activeCat === val ? ' active' : ''}`} onClick={() => setActiveCat(val)}>{label}</button>
            ))}
          </div>
        </div>

        <div className="product-grid" id="product-grid">
          {filteredList.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🔍</div>
              <h3>No products found</h3>
              <p>Try a different search or category.</p>
            </div>
          ) : filteredList.map(p => {
            const title = p.title || p.name || 'Untitled';
            const isSold = p.status === 'sold';
            const id = p._id || p.id || '';
            return (
              <div key={id} className={`product-card${isSold ? ' card-sold' : ''}`} onClick={() => setModalProduct(p)}>
                {isSold && <div className="badge-sold">SOLD</div>}
                <div className="badge-cat">{p.category || 'Other'}</div>
                {isSold && <div className="card-sold-overlay"></div>}
                {p.image
                  ? <img className="card-img" src={p.image} alt={title} />
                  : <div className="card-img-placeholder">{catEmoji(p.category)}</div>}
                <div className="card-body">
                  <div className="card-top">
                    <div className="card-name">{title}</div>
                    <div className="card-price">₹{p.price}</div>
                  </div>
                  <div className="card-meta">
                    <span>🎓 {p.college || ''}</span>
                    <span>📍 {p.location || ''}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Lost & Found Preview */}
      <section className="lf-section" id="lost-found-preview">
        <div className="lf-section-head">
          <h2>🔍 Lost &amp; Found</h2>
          <p>Help your fellow students — report or reclaim lost items on campus</p>
        </div>
        <div className="lf-columns">
          <div>
            <div className="lf-col-title">
              🔴 Lost Items
              <span className="lf-col-count" id="lf-lost-count">{allLF.filter(i => i.type === 'Lost').length}</span>
            </div>
            <div className="lf-preview-grid" id="lf-lost-grid">
              {buildLFCards(lostItems, 'lost')}
            </div>
            <Link to="/lost-found" className="lf-view-more">View all lost items →</Link>
          </div>
          <div>
            <div className="lf-col-title">
              🟢 Found Items
              <span className="lf-col-count" id="lf-found-count">{allLF.filter(i => i.type === 'Found').length}</span>
            </div>
            <div className="lf-preview-grid" id="lf-found-grid">
              {buildLFCards(foundItems, 'found')}
            </div>
            <Link to="/lost-found" className="lf-view-more">View all found items →</Link>
          </div>
        </div>
      </section>

      {/* Buy & Sell Modal */}
      <div className={`modal-overlay${modalProduct ? ' open' : ''}`} id="product-modal" onClick={e => { if (e.target.id === 'product-modal') setModalProduct(null); }}>
        {modalProduct && (
          <div className="modal-box">
            <button className="modal-close" onClick={() => setModalProduct(null)}>✕</button>
            <div id="modal-img-wrap">
              {modalProduct.image
                ? <img className="modal-img" src={modalProduct.image} alt={modalProduct.title || modalProduct.name} />
                : <div className="modal-img-placeholder">{catEmoji(modalProduct.category)}</div>}
            </div>
            <div className="modal-title" id="modal-name">{modalProduct.title || modalProduct.name || 'Untitled'}</div>
            <div className="modal-price" id="modal-price">₹{modalProduct.price}</div>
            <div className="modal-row"><strong>Category</strong><span>{modalProduct.category || '—'}</span></div>
            <div className="modal-row"><strong>Description</strong><span>{modalProduct.desc || modalProduct.description || '—'}</span></div>
            <div className="modal-row"><strong>College</strong><span>{modalProduct.college || '—'}</span></div>
            <div className="modal-row"><strong>Location</strong><span>{modalProduct.location || '—'}</span></div>
            <div className="modal-row"><strong>Seller</strong><span>{modalProduct.seller || '—'}</span></div>
            <div className="modal-row"><strong>Contact</strong><span>{modalProduct.contact || '—'}</span></div>
          </div>
        )}
      </div>

      {/* L&F Modal */}
      <div id="lf-modal" className={lfModalItem ? 'open' : ''} onClick={e => { if (e.target.id === 'lf-modal') setLfModalItem(null); }}>
        {lfModalItem && (
          <div className="lf-modal-box">
            <button className="lf-modal-close" onClick={() => setLfModalItem(null)}>✕</button>
            <div id="lf-modal-img-wrap">
              {lfModalItem.image
                ? <img style={{ width: '100%', maxHeight: '260px', objectFit: 'cover', borderRadius: '14px' }} src={lfModalItem.image} alt={lfModalItem.title || lfModalItem.name} />
                : <div style={{ width: '100%', height: '160px', background: '#f0f4f8', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem' }}>{catEmoji(lfModalItem.category)}</div>}
            </div>
            <div className="lf-modal-title" id="lf-modal-name">
              {lfModalItem.title || lfModalItem.name || 'Item'}
              &nbsp;
              {lfModalItem.type === 'Lost'
                ? <span className="lf-badge lf-badge-lost">Lost</span>
                : <span className="lf-badge lf-badge-found">Found</span>}
            </div>
            <div className="lf-modal-row"><strong>Description</strong><span>{lfModalItem.description || '—'}</span></div>
            <div className="lf-modal-row"><strong>Category</strong><span>{lfModalItem.category || '—'}</span></div>
            <div className="lf-modal-row"><strong>College</strong><span>{lfModalItem.college || '—'}</span></div>
            <div className="lf-modal-row"><strong>Location</strong><span>{lfModalItem.location || '—'}</span></div>
            <div className="lf-modal-row"><strong>Reporter</strong><span>{lfModalItem.seller || lfModalItem.name || '—'}</span></div>
            <div className="lf-modal-row"><strong>Contact</strong><span>{lfModalItem.contact || '—'}</span></div>
            <div className="lf-modal-row"><strong>Date</strong><span>{lfModalItem.date || '—'}</span></div>
          </div>
        )}
      </div>

      <Footer />
    </>
  );
}
