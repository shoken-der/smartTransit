import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search, MapPin, Compass } from 'lucide-react';

const HeroSection = () => {
  return (
    <div
      style={{
        width: '100%',
        minHeight: '88vh',
        position: 'relative',
        background: '#070B14',
        display: 'flex',
        alignItems: 'center',
        overflow: 'hidden',
        color: '#FFFFFF'
      }}
    >
      {/* Background Hero Image */}
      <img
        src="/hero-bus.jpg"
        alt="Smart City Transit"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'center right',
          opacity: 0.92,
          zIndex: 1
        }}
      />

      {/* Left-to-Right Dark Gradient: Provides deep background on left side for typography, keeping bus on right clear */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(to right, #070B14 0%, rgba(7, 11, 20, 0.95) 35%, rgba(7, 11, 20, 0.6) 60%, rgba(7, 11, 20, 0.15) 100%)',
          zIndex: 2,
          pointerEvents: 'none'
        }}
      />

      {/* Top Header Shadow */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '140px',
          background: 'linear-gradient(to bottom, #070B14 0%, rgba(7, 11, 20, 0.6) 60%, transparent 100%)',
          zIndex: 2,
          pointerEvents: 'none'
        }}
      />

      {/* Seamless Bottom Gradient Blend into Next Section */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '240px',
          background: 'linear-gradient(to bottom, transparent 0%, rgba(7, 11, 20, 0.5) 40%, rgba(7, 11, 20, 0.95) 85%, #070B14 100%)',
          zIndex: 2,
          pointerEvents: 'none'
        }}
      />

      {/* LEFT-ALIGNED HERO CONTENT */}
      <div
        style={{
          maxWidth: 1380,
          margin: '0 auto',
          padding: '60px 32px 80px',
          width: '100%',
          position: 'relative',
          zIndex: 4
        }}
      >
        <div style={{ maxWidth: '580px', display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Main Headline */}
          <h1
            style={{
              fontSize: 'clamp(2.6rem, 4.5vw, 4rem)',
              fontWeight: 900,
              lineHeight: 1.12,
              letterSpacing: '-0.03em',
              margin: 0,
              textShadow: '0 4px 30px rgba(0, 0, 0, 0.9)'
            }}
          >
            Track Every Connected Beat of <br />
            <span
              style={{
                background: 'linear-gradient(135deg, #FFFFFF 20%, #38BDF8 65%, #2563EB 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                textShadow: 'none'
              }}
            >
              City Buses.
            </span>
          </h1>

          {/* Simple, clear subtext */}
          <p
            style={{
              fontSize: '1.125rem',
              color: '#94A3B8',
              lineHeight: 1.6,
              margin: 0,
              textShadow: '0 2px 12px rgba(0, 0, 0, 0.9)'
            }}
          >
            See exact bus locations live on the map, check arrival times, and travel without waiting.
          </p>

          {/* Action CTAs */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 8, flexWrap: 'wrap' }}>
            <Link
              to="/passenger"
              className="btn-primary"
              style={{ padding: '13px 28px', fontSize: '0.95rem' }}
            >
              <span>Track Live Bus</span>
              <ArrowRight size={17} />
            </Link>

            <Link
              to="/routes"
              className="btn-secondary"
              style={{ padding: '13px 24px', fontSize: '0.95rem' }}
            >
              View Routes & Stops
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroSection;
