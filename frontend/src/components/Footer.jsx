import React from 'react';
import { Link } from 'react-router-dom';
import TransitLogo from './TransitLogo';

const Footer = () => {
  return (
    <footer style={{
      background: '#05080F',
      borderTop: '1px solid rgba(255, 255, 255, 0.08)',
      padding: '40px 24px 32px',
      color: '#94A3B8',
      fontSize: '0.875rem'
    }}>
      <div style={{
        maxWidth: 1380,
        margin: '0 auto',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 20
      }}>
        {/* Brand & Copyright */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <TransitLogo size={32} />
          <div>
            <span style={{ fontWeight: 700, color: '#FFFFFF', fontSize: '1rem', letterSpacing: '-0.01em' }}>
              SmartTransit
            </span>
            <span style={{ marginLeft: 12, color: '#64748B', fontSize: '0.813rem' }}>
              © {new Date().getFullYear()} All rights reserved.
            </span>
          </div>
        </div>

        {/* Minimal Navigation Links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, fontSize: '0.875rem' }}>
          <Link to="/passenger" style={{ color: '#94A3B8', textDecoration: 'none', transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = '#38BDF8'} onMouseLeave={e => e.target.style.color = '#94A3B8'}>
            Live Bus Tracking
          </Link>
          <Link to="/routes" style={{ color: '#94A3B8', textDecoration: 'none', transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = '#38BDF8'} onMouseLeave={e => e.target.style.color = '#94A3B8'}>
            Bus Routes & Stops
          </Link>
          <Link to="/login" style={{ color: '#94A3B8', textDecoration: 'none', transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = '#38BDF8'} onMouseLeave={e => e.target.style.color = '#94A3B8'}>
            Sign In
          </Link>
        </div>

        {/* Live System Indicator */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.75rem', color: '#64748B' }}>
          <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#10B981', boxShadow: '0 0 8px #10B981' }} />
          <span>Real-Time Tracking Online</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
