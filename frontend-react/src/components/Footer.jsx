import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div className="footer-brand">
          <div className="logo-text">UniBaa<span>zar</span></div>
          <p>Your trusted campus marketplace.</p>
        </div>
        <div>
          <h4>Quick Links</h4>
          <div className="footer-links">
            <Link to="/">Home</Link>
            <Link to="/upload">Buy&amp;Sell</Link>
            <Link to="/lost-found">Lost&amp;Found</Link>
            <Link to="/login">Sign In</Link>
          </div>
        </div>
        <div>
          <h4>Contact</h4>
          <div className="footer-links">
            <a href="#">support@unibaazar.com</a>
            <a href="#">Jaipur, Rajasthan</a>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 UniBaazar — Built for Students</span>
      </div>
    </footer>
  );
}
