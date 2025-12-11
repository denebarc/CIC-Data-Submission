import React, { useState, useEffect } from 'react';
import LoginPage from './LoginPage';
import CicDataSubmission from './CicDataSubmission';
import { LogOut } from 'lucide-react';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [providerCode, setProviderCode] = useState('');

  // Check if user is already logged in on mount
  useEffect(() => {
    const authStatus = localStorage.getItem('isAuthenticated');
    const storedUsername = localStorage.getItem('username');
    const storedProviderCode = localStorage.getItem('providerCode');
    
    if (authStatus === 'true' && storedUsername && storedProviderCode) {
      setIsAuthenticated(true);
      setUsername(storedUsername);
      setProviderCode(storedProviderCode);
    }
  }, []);

  const handleLoginSuccess = () => {
    const storedUsername = localStorage.getItem('username');
    const storedProviderCode = localStorage.getItem('providerCode');
    setIsAuthenticated(true);
    setUsername(storedUsername);
    setProviderCode(storedProviderCode);
  };

  const handleLogout = () => {
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('username');
    localStorage.removeItem('providerCode');
    setIsAuthenticated(false);
    setUsername('');
    setProviderCode('');
  };

  // Show login page if not authenticated
  if (!isAuthenticated) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  // Show main app with logout button if authenticated
  return (
    <div style={{ position: 'relative', minHeight: '100vh' }}>
      {/* Logout Button */}
      <div style={{
        position: 'fixed',
        top: '1rem',
        right: '1rem',
        zIndex: 1000,
      }}>
        <button
          onClick={handleLogout}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.75rem 1.25rem',
            background: 'rgba(239, 68, 68, 0.1)',
            border: '2px solid rgba(239, 68, 68, 0.3)',
            borderRadius: '100px',
            color: '#dc2626',
            fontSize: '0.875rem',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            fontFamily: '"Crimson Pro", "Georgia", serif',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(239, 68, 68, 0.15)';
            e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.5)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)';
            e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.3)';
          }}
        >
          <LogOut size={16} />
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', lineHeight: '1.2' }}>
            <span>{username}</span>
            <span style={{ fontSize: '0.7rem', opacity: 0.8 }}>{providerCode}</span>
          </div>
        </button>
      </div>

      {/* Main Application */}
      <CicDataSubmission />
    </div>
  );
}