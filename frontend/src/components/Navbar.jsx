import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import TransitLogo from './TransitLogo';
import { LogOut, Menu, X, ArrowRight, User } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const getDashboardPath = () => {
    if (!user) return '/login';
    switch (user.role) {
      case 'ADMIN': return '/admin';
      case 'DRIVER': return '/driver';
      case 'PASSENGER': return '/passenger';
      default: return '/';
    }
  };

  const navLinks = [
    { label: 'Live Bus Tracking', path: '/passenger' },
    { label: 'Bus Routes & Stops', path: '/routes' },
  ];

  return (
    <header style={{
      background: scrolled ? 'rgba(7, 11, 20, 0.94)' : 'rgba(7, 11, 20, 0.85)',
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
      position: 'sticky',
      top: 0,
      zIndex: 1000,
      width: '100%',
      transition: 'all 0.3s ease'
    }}>
      <div style={{
        maxWidth: 1380,
        margin: '0 auto',
        padding: '0 24px',
        height: 72,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        {/* Brand: Clean modern custom transit icon + Name */}
        <Link to="/" style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          textDecoration: 'none'
        }}>
          <TransitLogo size={42} />
          <span style={{
            fontWeight: 800,
            fontSize: '1.35rem',
            letterSpacing: '-0.02em',
            color: '#FFFFFF'
          }}>
            SmartTransit
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <nav style={{
          display: 'none',
          alignItems: 'center',
          gap: 28,
        }} className="desktop-nav">
          {navLinks.map((item, idx) => {
            const isActive = location.pathname === item.path;
            const textColor = isActive ? '#38BDF8' : '#94A3B8';

            return (
              <Link
                key={idx}
                to={item.path}
                style={{
                  color: textColor,
                  fontSize: '0.938rem',
                  fontWeight: isActive ? 600 : 500,
                  textDecoration: 'none',
                  transition: 'color 0.2s',
                  padding: '8px 0'
                }}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right CTA / User State */}
        <div style={{
          display: 'none',
          alignItems: 'center',
          gap: 14
        }} className="desktop-actions">
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Link
                to={getDashboardPath()}
                className="btn-primary"
                style={{
                  padding: '8px 16px',
                  fontSize: '0.875rem'
                }}
              >
                <User size={16} />
                <span>My Dashboard</span>
              </Link>

              <button
                onClick={logout}
                className="btn-secondary"
                style={{
                  padding: '8px 12px',
                  fontSize: '0.875rem'
                }}
                title="Log Out"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Link
                to="/login"
                className="btn-secondary"
                style={{
                  minWidth: '105px',
                  height: '40px',
                  padding: '0 18px',
                  fontSize: '0.875rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="btn-primary"
                style={{
                  minWidth: '105px',
                  height: '40px',
                  padding: '0 18px',
                  fontSize: '0.875rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                Register
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'transparent',
            border: 'none',
            color: '#FFFFFF',
            cursor: 'pointer',
            padding: 8
          }}
          className="mobile-menu-btn"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div style={{
          background: '#070B14',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
          padding: '16px 24px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: 16
        }}>
          {navLinks.map((item, idx) => (
            <Link
              key={idx}
              to={item.path}
              style={{
                color: '#F8FAFC',
                fontSize: '1rem',
                fontWeight: 600,
                textDecoration: 'none',
                padding: '8px 0'
              }}
            >
              {item.label}
            </Link>
          ))}
          <hr style={{ borderColor: 'rgba(255, 255, 255, 0.1)' }} />
          {user ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <Link to={getDashboardPath()} className="btn-primary" style={{ width: '100%' }}>
                My Dashboard
              </Link>
              <button onClick={logout} className="btn-secondary" style={{ width: '100%' }}>
                Log Out
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 10 }}>
              <Link to="/login" className="btn-secondary" style={{ flex: 1, textAlign: 'center' }}>
                Sign In
              </Link>
              <Link to="/register" className="btn-primary" style={{ flex: 1, textAlign: 'center' }}>
                Register
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Responsive Media Query Styles */}
      <style>{`
        @media (min-width: 768px) {
          .desktop-nav {
            display: flex !important;
          }
          .desktop-actions {
            display: flex !important;
          }
          .mobile-menu-btn {
            display: none !important;
          }
        }
      `}</style>
    </header>
  );
};

export default Navbar;
