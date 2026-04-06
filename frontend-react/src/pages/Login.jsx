import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import ToastContainer from '../components/ToastContainer';
import { getUser } from '../utils';
import '../styles/login.css';

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function checkStrengthCalc(value) {
  if (!value) return { width: 0, color: '#e74c3c' };
  if (value.length < 5) return { width: 25, color: '#e74c3c' };
  if (value.length < 8) return { width: 55, color: '#f39c12' };
  if (value.length < 12) return { width: 80, color: '#547792' };
  return { width: 100, color: '#27ae60' };
}

export default function Login() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('login');

  // Login fields
  const [lEmail, setLEmail] = useState('');
  const [lPw, setLPw] = useState('');
  const [lPwVisible, setLPwVisible] = useState(false);
  const [lEmailErr, setLEmailErr] = useState('');
  const [lPwErr, setLPwErr] = useState('');

  // Signup fields
  const [sName, setSName] = useState('');
  const [sEmail, setSEmail] = useState('');
  const [sPw, setSPw] = useState('');
  const [sPwVisible, setSPwVisible] = useState(false);
  const [sCollege, setSCollege] = useState('');
  const [sNameErr, setSNameErr] = useState('');
  const [sEmailErr, setSEmailErr] = useState('');
  const [sPwErr, setSPwErr] = useState('');
  const [sCollegeErr, setSCollegeErr] = useState('');

  useEffect(() => {
    if (getUser()) navigate('/');
  }, []);

  const strength = checkStrengthCalc(sPw);

  async function doLogin() {
    let valid = true;
    if (!validateEmail(lEmail)) { setLEmailErr('Enter a valid email.'); valid = false; } else setLEmailErr('');
    if (!lPw) { setLPwErr('Password is required.'); valid = false; } else setLPwErr('');
    if (!valid) return;

    try {
      const res = await fetch('http://localhost:5001/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: lEmail, password: lPw })
      });
      const data = await res.json();
      if (!res.ok) { setLPwErr(data.message || 'Login failed'); return; }
      localStorage.setItem('user', JSON.stringify(data));
      navigate('/');
    } catch (err) {
      setLPwErr('Network error. Try again.');
    }
  }

  async function doSignup() {
    let valid = true;
    if (!sName) { setSNameErr('Name is required.'); valid = false; } else setSNameErr('');
    if (!validateEmail(sEmail)) { setSEmailErr('Enter a valid email.'); valid = false; } else setSEmailErr('');
    if (sPw.length < 6) { setSPwErr('Password must be at least 6 characters.'); valid = false; } else setSPwErr('');
    if (!sCollege) { setSCollegeErr('College is required.'); valid = false; } else setSCollegeErr('');
    if (!valid) return;

    try {
      const res = await fetch('http://localhost:5001/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: sName, email: sEmail, password: sPw, college: sCollege })
      });
      const data = await res.json();
      if (!res.ok) { setSEmailErr(data.message || 'Signup failed'); return; }
      localStorage.setItem('user', JSON.stringify(data));
      navigate('/');
    } catch (err) {
      setSEmailErr('Network error. Try again.');
    }
  }

  return (
    <>
      <ToastContainer />
      <Navbar />

      <div className="login-page">
        <div className="login-blob1"></div>
        <div className="login-blob2"></div>
        <div className="login-box">
          <div className="login-logo">
            <div className="login-logo-text">UniBaa<span>zar</span></div>
            <p style={{ color: 'var(--muted)', fontSize: '0.82rem', marginTop: '6px' }}>Campus marketplace for students</p>
          </div>

          <div className="auth-tabs">
            <button className={`auth-tab${tab === 'login' ? ' active' : ''}`} id="tab-login" onClick={() => setTab('login')}>Login</button>
            <button className={`auth-tab${tab === 'signup' ? ' active' : ''}`} id="tab-signup" onClick={() => setTab('signup')}>Sign Up</button>
          </div>

          {/* Login Form */}
          <div className={`auth-form${tab === 'login' ? ' active' : ''}`} id="form-login">
            <div className="form-group">
              <label className="form-label" htmlFor="l-email">Email</label>
              <input type="email" className="form-input" id="l-email" placeholder="you@college.edu" value={lEmail} onChange={e => setLEmail(e.target.value)} />
              {lEmailErr && <div className="error-msg" style={{ display: 'block' }}>{lEmailErr}</div>}
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="l-pw">Password</label>
              <div className="input-wrap">
                <input type={lPwVisible ? 'text' : 'password'} className="form-input" id="l-pw" placeholder="Your password" value={lPw} onChange={e => setLPw(e.target.value)} />
                <button className="toggle-pw" type="button" onClick={() => setLPwVisible(!lPwVisible)}>{lPwVisible ? '🙈' : '👁'}</button>
              </div>
              {lPwErr && <div className="error-msg" style={{ display: 'block' }}>{lPwErr}</div>}
            </div>
            <button className="btn-submit-upload" onClick={doLogin} style={{ marginTop: '8px' }}>Login →</button>
            <div className="login-footer">
              Don't have an account?{' '}
              <a href="#" onClick={e => { e.preventDefault(); setTab('signup'); }} style={{ color: 'var(--navy)', fontWeight: 600 }}>Sign Up</a>
            </div>
          </div>

          {/* Signup Form */}
          <div className={`auth-form${tab === 'signup' ? ' active' : ''}`} id="form-signup">
            <div className="form-group">
              <label className="form-label" htmlFor="s-name">Full Name</label>
              <input type="text" className="form-input" id="s-name" placeholder="Your full name" value={sName} onChange={e => setSName(e.target.value)} />
              {sNameErr && <div className="error-msg" style={{ display: 'block' }}>{sNameErr}</div>}
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="s-email">Email</label>
              <input type="email" className="form-input" id="s-email" placeholder="you@college.edu" value={sEmail} onChange={e => setSEmail(e.target.value)} />
              {sEmailErr && <div className="error-msg" style={{ display: 'block' }}>{sEmailErr}</div>}
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="s-pw">Password</label>
              <div className="input-wrap">
                <input type={sPwVisible ? 'text' : 'password'} className="form-input" id="s-pw" placeholder="Min 6 characters" value={sPw} onChange={e => setSPw(e.target.value)} />
                <button className="toggle-pw" type="button" onClick={() => setSPwVisible(!sPwVisible)}>{sPwVisible ? '🙈' : '👁'}</button>
              </div>
              {/* <div className="strength-bar">
                <div className="strength-fill" id="strength-fill" style={{ width: strength.width + '%', background: strength.color }}></div>
              </div> */}
              {sPwErr && <div className="error-msg" style={{ display: 'block' }}>{sPwErr}</div>}
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="s-college">College</label>
              <select className="form-select" id="s-college" value={sCollege} onChange={e => setSCollege(e.target.value)}>
                <option value="">— Select College —</option>
                <option>SKIT Jaipur</option>
                <option>MNIT Jaipur</option>
                <option>VGU Jaipur</option>
                <option>VJNU Jaipur</option>
                <option>SGVU Jaipur</option>
              </select>
              {sCollegeErr && <div className="error-msg" style={{ display: 'block' }}>{sCollegeErr}</div>}
            </div>
            <button className="btn-submit-upload" onClick={doSignup} style={{ marginTop: '8px' }}>Create Account →</button>
            <div className="login-footer">
              Already have an account?{' '}
              <a href="#" onClick={e => { e.preventDefault(); setTab('login'); }} style={{ color: 'var(--navy)', fontWeight: 600 }}>Login</a>
            </div>
          </div>

        </div>
      </div>
    </>
  );
}
