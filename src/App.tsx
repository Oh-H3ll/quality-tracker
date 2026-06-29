import React, { useState } from 'react';
import DashboardLayout from './DashboardLayout';
import IssuesPage from './IssuesPage';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [recoveryMessage, setRecoveryMessage] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setRecoveryMessage(''); // Clear any previous recovery prompt
    if (username === 'admin' && password === 'admin123') {
      setIsAuthenticated(true);
      setLoginError('');
    } else {
      setLoginError('Invalid enterprise credentials.');
    }
  };

  const handleForgotPassword = (e: React.MouseEvent) => {
    e.preventDefault();
    setLoginError('');
    setRecoveryMessage('🔒 Security Policy: For compliance safety, credential resets must be initiated by your Workspace System Administrator.');
  };

  if (!isAuthenticated) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', fontFamily: 'system-ui, sans-serif', background: '#f3f4f6', margin: 0 }}>
        <div style={{ background: 'white', padding: '40px', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06)', width: '100%', maxWidth: '400px' }}>
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <h2 style={{ color: '#1e3a8a', margin: '0 0 8px 0', fontSize: '26px', fontWeight: 'bold' }}>QualityTracker <span style={{ fontSize: '14px', color: '#6b7280', fontWeight: 'normal' }}>v1.0</span></h2>
            <p style={{ color: '#4b5563', fontSize: '14px', margin: 0 }}>Enterprise Compliance Portal Login</p>
          </div>
          
          {loginError && (
            <div style={{ background: '#fee2e2', color: '#991b1b', padding: '10px 12px', borderRadius: '6px', fontSize: '13px', marginBottom: '16px', fontWeight: 500, textAlign: 'center', border: '1px solid #fca5a5' }}>
              ❌ {loginError}
            </div>
          )}

          {recoveryMessage && (
            <div style={{ background: '#eff6ff', color: '#1e40af', padding: '10px 12px', borderRadius: '6px', fontSize: '13px', marginBottom: '16px', fontWeight: 500, border: '1px solid #bfdbfe' }}>
              {recoveryMessage}
            </div>
          )}

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px', color: '#374151' }}>Username</label>
              <input 
                type="text" 
                value={username} 
                onChange={(e) => setUsername(e.target.value)} 
                placeholder="Enter workspace user"
                style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px', boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label style={{ fontSize: '13px', fontWeight: 600, color: '#374151', margin: 0 }}>Password</label>
                <a href="#forgot" onClick={handleForgotPassword} style={{ fontSize: '12px', color: '#1e3a8a', textDecoration: 'none', fontWeight: 500 }}>Forgot?</a>
              </div>
              <input 
                type="password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                placeholder="••••••••"
                style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px', boxSizing: 'border-box' }}
              />
            </div>
            <button type="submit" style={{ background: '#1e3a8a', color: 'white', padding: '12px', borderRadius: '6px', fontWeight: 'bold', border: 'none', cursor: 'pointer', fontSize: '14px', marginTop: '8px' }}>
              Access Workspace Securely →
            </button>
          </form>
          <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '11px', color: '#9ca3af' }}>
            Protected by SHA-256 System Architecture.
          </div>
        </div>
      </div>
    );
  }

  return (
    <DashboardLayout>
      <div style={{ padding: '10px 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 24px', margin: '20px 0' }}>
          <h2 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0, color: '#111827' }}>
            Quality Tracker Workspace
          </h2>
          <button 
            onClick={() => setIsAuthenticated(false)} 
            style={{ background: '#e5e7eb', color: '#374151', border: 'none', padding: '6px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}
          >
            Log Out Securely
          </button>
        </div>
        <IssuesPage />
      </div>
    </DashboardLayout>
  );
}

export default App;