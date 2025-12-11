import React, { useState } from 'react';
import { Lock, User, Eye, EyeOff, AlertCircle, CheckCircle, Building2 } from 'lucide-react';

export default function LoginPage({ onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [providerCode, setProviderCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Hardcoded credentials
  const VALID_USERNAME = 'VinceBendijo';
  const VALID_PASSWORD = 'PaeteLaguna1213';
  const VALID_PROVIDER_CODE = 'RB003850';

  // Password validation
  const validatePassword = (pwd) => {
    const minLength = pwd.length >= 10;
    const hasUppercase = /[A-Z]/.test(pwd);
    const hasLowercase = /[a-z]/.test(pwd);
    const hasNumber = /[0-9]/.test(pwd);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(pwd);

    return {
      minLength,
      hasUppercase,
      hasLowercase,
      hasNumber,
      hasSpecialChar,
      isValid: minLength && hasUppercase && hasLowercase && hasNumber
    };
  };

  const passwordValidation = validatePassword(password);

  const handleLogin = (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Simulate loading delay for better UX
    setTimeout(() => {
      if (username === VALID_USERNAME && password === VALID_PASSWORD && providerCode === VALID_PROVIDER_CODE) {
        // Successful login
        localStorage.setItem('isAuthenticated', 'true');
        localStorage.setItem('username', username);
        localStorage.setItem('providerCode', providerCode);
        onLoginSuccess();
      } else {
        // Failed login
        setError('Invalid credentials. Please check your username, password, and provider code.');
        setIsLoading(false);
      }
    }, 800);
  };

  return (
    <div style={{
      minHeight: '100vh',
      width: '100%',
      background: 'linear-gradient(135deg, #08B3E5 0%, #0891B2 50%, #0E7490 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1rem',
      boxSizing: 'border-box',
      fontFamily: '"Crimson Pro", "Georgia", serif',
    }}>
      {/* Login Card */}
      <div style={{
        background: '#ffffff',
        borderRadius: '1.5rem',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
        width: '100%',
        maxWidth: '480px',
        padding: 'clamp(2rem, 5vw, 3rem)',
        boxSizing: 'border-box',
      }}>
        {/* Logo and Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <img 
            src="/RuralBankPaete.png" 
            alt="Rural Bank of Paete Logo" 
            style={{
              width: '100px',
              height: '100px',
              objectFit: 'contain',
              marginBottom: '1rem',
              display: 'block',
              marginLeft: 'auto',
              marginRight: 'auto',
            }}
          />
          <h1 style={{
            margin: '0 0 0.5rem 0',
            fontSize: 'clamp(1.5rem, 4vw, 2rem)',
            fontWeight: '700',
            color: '#1a1a1a',
            letterSpacing: '-0.02em',
          }}>
            Rural Bank of Paete
          </h1>
          <p style={{
            margin: 0,
            fontSize: 'clamp(0.9rem, 2vw, 1rem)',
            color: '#6b7280',
            fontStyle: 'italic',
          }}>
            Borrower & Loan Data System
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin}>
          {/* Username Field */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{
              display: 'block',
              fontSize: '0.875rem',
              fontWeight: '600',
              color: '#374151',
              marginBottom: '0.5rem',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}>
              Username
            </label>
            <div style={{ position: 'relative' }}>
              <User 
                size={20} 
                color="#6b7280" 
                style={{
                  position: 'absolute',
                  left: '1rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  pointerEvents: 'none',
                }}
              />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                required
                style={{
                  width: '100%',
                  padding: '0.875rem 1rem 0.875rem 3rem',
                  fontSize: '1rem',
                  border: '2px solid #e5e7eb',
                  borderRadius: '0.75rem',
                  boxSizing: 'border-box',
                  transition: 'all 0.2s ease',
                  fontFamily: 'inherit',
                  outline: 'none',
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#08B3E5';
                  e.target.style.boxShadow = '0 0 0 3px rgba(8, 179, 229, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#e5e7eb';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>
          </div>

          {/* Provider Code Field */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{
              display: 'block',
              fontSize: '0.875rem',
              fontWeight: '600',
              color: '#374151',
              marginBottom: '0.5rem',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}>
              Provider Code
            </label>
            <div style={{ position: 'relative' }}>
              <Building2 
                size={20} 
                color="#6b7280" 
                style={{
                  position: 'absolute',
                  left: '1rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  pointerEvents: 'none',
                }}
              />
              <input
                type="text"
                value={providerCode}
                onChange={(e) => setProviderCode(e.target.value.toUpperCase())}
                placeholder="Enter provider code"
                required
                maxLength={8}
                style={{
                  width: '100%',
                  padding: '0.875rem 1rem 0.875rem 3rem',
                  fontSize: '1rem',
                  border: '2px solid #e5e7eb',
                  borderRadius: '0.75rem',
                  boxSizing: 'border-box',
                  transition: 'all 0.2s ease',
                  fontFamily: 'inherit',
                  outline: 'none',
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#08B3E5';
                  e.target.style.boxShadow = '0 0 0 3px rgba(8, 179, 229, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#e5e7eb';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>
            <div style={{
              marginTop: '0.5rem',
              fontSize: '0.75rem',
              color: '#6b7280',
              fontStyle: 'italic',
            }}>
              Format: RB######
            </div>
          </div>

          {/* Password Field */}
          <div style={{ marginBottom: '1rem' }}>
            <label style={{
              display: 'block',
              fontSize: '0.875rem',
              fontWeight: '600',
              color: '#374151',
              marginBottom: '0.5rem',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <Lock 
                size={20} 
                color="#6b7280" 
                style={{
                  position: 'absolute',
                  left: '1rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  pointerEvents: 'none',
                }}
              />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                style={{
                  width: '100%',
                  padding: '0.875rem 3rem 0.875rem 3rem',
                  fontSize: '1rem',
                  border: '2px solid #e5e7eb',
                  borderRadius: '0.75rem',
                  boxSizing: 'border-box',
                  transition: 'all 0.2s ease',
                  fontFamily: 'inherit',
                  outline: 'none',
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#08B3E5';
                  e.target.style.boxShadow = '0 0 0 3px rgba(8, 179, 229, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#e5e7eb';
                  e.target.style.boxShadow = 'none';
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '1rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {showPassword ? (
                  <EyeOff size={20} color="#6b7280" />
                ) : (
                  <Eye size={20} color="#6b7280" />
                )}
              </button>
            </div>
          </div>

          {/* Password Strength Indicator */}
          {password && (
            <div style={{
              background: '#f9fafb',
              border: '1px solid #e5e7eb',
              borderRadius: '0.75rem',
              padding: '1rem',
              marginBottom: '1.5rem',
            }}>
              <div style={{
                fontSize: '0.75rem',
                fontWeight: '600',
                color: '#374151',
                marginBottom: '0.75rem',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}>
                Password Requirements:
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {[
                  { label: 'At least 10 characters', valid: passwordValidation.minLength },
                  { label: 'One uppercase letter (A-Z)', valid: passwordValidation.hasUppercase },
                  { label: 'One lowercase letter (a-z)', valid: passwordValidation.hasLowercase },
                  { label: 'One number (0-9)', valid: passwordValidation.hasNumber },
                  { label: 'Special character (optional)', valid: passwordValidation.hasSpecialChar, optional: true },
                ].map((req, idx) => (
                  <div key={idx} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontSize: '0.875rem',
                  }}>
                    {req.valid ? (
                      <CheckCircle size={16} color="#16a34a" />
                    ) : (
                      <div style={{
                        width: '16px',
                        height: '16px',
                        borderRadius: '50%',
                        border: '2px solid #d1d5db',
                      }} />
                    )}
                    <span style={{
                      color: req.valid ? '#16a34a' : '#6b7280',
                      fontWeight: req.valid ? '600' : '400',
                    }}>
                      {req.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div style={{
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: '0.75rem',
              padding: '0.875rem 1rem',
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
            }}>
              <AlertCircle size={20} color="#dc2626" />
              <span style={{
                color: '#dc2626',
                fontSize: '0.875rem',
                fontWeight: '500',
              }}>
                {error}
              </span>
            </div>
          )}

          {/* Login Button */}
          <button
            type="submit"
            disabled={isLoading || !passwordValidation.isValid}
            style={{
              width: '100%',
              padding: '1rem',
              fontSize: '1rem',
              fontWeight: '600',
              color: '#ffffff',
              background: isLoading || !passwordValidation.isValid 
                ? '#9ca3af' 
                : 'linear-gradient(135deg, #08B3E5 0%, #0891B2 100%)',
              border: 'none',
              borderRadius: '0.75rem',
              cursor: isLoading || !passwordValidation.isValid ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s ease',
              fontFamily: 'inherit',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              boxShadow: isLoading || !passwordValidation.isValid 
                ? 'none' 
                : '0 4px 12px rgba(8, 179, 229, 0.3)',
            }}
            onMouseEnter={(e) => {
              if (!isLoading && passwordValidation.isValid) {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 6px 16px rgba(8, 179, 229, 0.4)';
              }
            }}
            onMouseLeave={(e) => {
              if (!isLoading && passwordValidation.isValid) {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(8, 179, 229, 0.3)';
              }
            }}
          >
            {isLoading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        {/* Footer */}
        <div style={{
          marginTop: '2rem',
          paddingTop: '1.5rem',
          borderTop: '1px solid #e5e7eb',
          textAlign: 'center',
        }}>
          <p style={{
            margin: 0,
            fontSize: '0.75rem',
            color: '#9ca3af',
          }}>
            © 2024 Rural Bank of Paete, Inc. All rights reserved.
          </p>
          <p style={{
            margin: '0.5rem 0 0 0',
            fontSize: '0.75rem',
            color: '#9ca3af',
          }}>
            Established 1966
          </p>
        </div>
      </div>
    </div>
  );
}