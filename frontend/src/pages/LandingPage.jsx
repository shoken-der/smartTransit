import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import HeroSection from '../components/HeroSection';
import api from '../services/api';
import {
  Bus, MapPin, Compass, ArrowRight,
  Shield, Clock, Radio,
  Search, Smartphone, Server, Users, Route as RouteIcon,
  CheckCircle2, ChevronRight
} from 'lucide-react';

const previewBusIcon = L.divIcon({
  html: `<div style="
    background: linear-gradient(135deg, #3B82F6, #06B6D4);
    border: 2px solid #FFFFFF;
    border-radius: 50%;
    width: 34px; height: 34px;
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 0 20px rgba(6,182,212,0.6);
    font-size: 16px; color: white;
  ">🚌</div>`,
  className: '',
  iconSize: [34, 34],
  iconAnchor: [17, 17],
});

const previewStopIcon = (color) => L.divIcon({
  html: `<div style="
    background: ${color};
    border: 2px solid #ffffff;
    border-radius: 50%;
    width: 14px; height: 14px;
    box-shadow: 0 0 12px ${color};
  "></div>`,
  className: '',
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

const LandingPage = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [routes, setRoutes] = useState([]);

  useEffect(() => {
    api.get('/passenger/routes/search?q=')
      .then(res => {
        if (res.data?.data) setRoutes(res.data.data);
      })
      .catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/passenger?q=${encodeURIComponent(searchQuery)}`);
  };

  const routeCoords = [
    [31.634, 74.872], [31.598, 74.950], [31.560, 75.030],
    [31.520, 75.110], [31.485, 75.180], [31.459, 75.241],
    [31.420, 75.310], [31.385, 75.380], [31.330, 75.450],
    [31.299, 75.576]
  ];

  const features = [
    {
      icon: Compass,
      title: 'Live Bus Tracking',
      desc: 'Watch your bus move in real-time on an interactive map with updated GPS locations.',
      color: '#3B82F6'
    },
    {
      icon: Clock,
      title: 'Accurate Arrival Time',
      desc: 'Know exactly when the bus will reach your stop so you never have to stand and wait.',
      color: '#06B6D4'
    },
    {
      icon: RouteIcon,
      title: 'Complete Route Maps',
      desc: 'View all bus stops along the way, find nearby stations, and plan your journey easily.',
      color: '#10B981'
    },
    {
      icon: Shield,
      title: 'Verified Drivers',
      desc: 'Only authorized drivers share location updates, ensuring safe and trusted travel.',
      color: '#F59E0B'
    },
    {
      icon: Radio,
      title: 'Instant Updates',
      desc: 'Live updates reach your phone without needing to refresh or reload the page.',
      color: '#3B82F6'
    },
    {
      icon: Users,
      title: 'Easy for Everyone',
      desc: 'Clean and simple design built for daily commuters, students, and office travelers.',
      color: '#06B6D4'
    }
  ];

  const workflowSteps = [
    {
      icon: Smartphone,
      num: '01',
      title: 'Driver Starts Trip',
      desc: 'The driver starts the journey on their phone and location sharing begins automatically.',
      color: '#3B82F6'
    },
    {
      icon: Server,
      num: '02',
      title: 'System Calculates Time',
      desc: 'The smart system calculates distance, vehicle speed, and estimated arrival times.',
      color: '#06B6D4'
    },
    {
      icon: Radio,
      num: '03',
      title: 'Live Map Moves',
      desc: 'Bus movements and stop updates are sent to the live map instantly.',
      color: '#3B82F6'
    },
    {
      icon: MapPin,
      num: '04',
      title: 'Passenger Boards Safely',
      desc: 'You see the bus arriving at your stop and board right on schedule.',
      color: '#10B981'
    }
  ];

  return (
    <div style={{ background: '#070B14', minHeight: '100vh', color: '#F8FAFC' }}>
      {/* High-Resolution Hero Section with user's image & left-aligned tagline */}
      <HeroSection />

      {/* QUICK SEARCH BAR */}
      <section style={{
        maxWidth: 1380,
        margin: '0 auto',
        padding: '16px 24px 0',
        position: 'relative',
        zIndex: 10
      }}>
        <div style={{
          background: 'rgba(12, 18, 34, 0.95)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderRadius: 'var(--radius-xl)',
          padding: '28px 36px',
          boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.8), 0 0 35px rgba(59, 130, 246, 0.15)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 24,
          alignItems: 'center'
        }}>
          {/* Quick Search Form */}
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: 12, flex: 2 }}>
            <div style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              background: 'rgba(17, 26, 46, 0.8)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: 'var(--radius-md)',
              padding: '12px 18px'
            }}>
              <Search size={20} color="#06B6D4" />
              <input
                type="text"
                placeholder="Where do you want to go? (e.g. R-335E or Whitefield)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  border: 'none',
                  outline: 'none',
                  background: 'transparent',
                  width: '100%',
                  fontSize: '0.938rem',
                  fontFamily: 'inherit',
                  color: '#FFFFFF'
                }}
              />
            </div>
            <button type="submit" className="btn-primary" style={{ padding: '12px 24px', whiteSpace: 'nowrap' }}>
              Find Bus
              <ArrowRight size={16} />
            </button>
          </form>

          {/* Highlights */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-around',
            borderLeft: '1px solid rgba(255, 255, 255, 0.1)',
            paddingLeft: 24,
            gap: 20
          }}>
            <div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#FFFFFF' }}>Live GPS</div>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Updated Every Second</div>
            </div>
            <div style={{ width: 1, height: 32, background: 'rgba(255, 255, 255, 0.1)' }} />
            <div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#38BDF8' }}>Zero Wait</div>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Accurate Arrival Times</div>
            </div>
            <div style={{ width: 1, height: 32, background: 'rgba(255, 255, 255, 0.1)' }} />
            <div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#10B981' }}>100% Free</div>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Open For Passengers</div>
            </div>
          </div>
        </div>
      </section>

      {/* POPULAR BUS ROUTES */}
      {routes.length > 0 && (
        <section style={{ maxWidth: 1380, margin: '64px auto 0', padding: '0 24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24 }}>
            <div>
              <span className="badge-status badge-cyan">Active Bus Lines</span>
              <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#FFFFFF', marginTop: 8 }}>
                Popular Bus Routes
              </h2>
            </div>
            <Link to="/routes" className="btn-ghost" style={{ gap: 6 }}>
              <span>View All Routes</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
            {routes.slice(0, 3).map((route) => (
              <div key={route.id} className="st-card st-card-interactive" style={{ padding: '24px 28px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <span style={{
                    background: 'rgba(59, 130, 246, 0.15)',
                    color: '#60A5FA',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    padding: '4px 10px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid rgba(59, 130, 246, 0.3)'
                  }}>
                    ROUTE #{route.id}
                  </span>
                  <span style={{ fontSize: '0.813rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                    {route.stops?.length || 0} Stops on this line
                  </span>
                </div>

                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#FFFFFF', marginBottom: 8 }}>
                  {route.routeNumber || route.name}
                </h3>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: 20 }}>
                  <MapPin size={16} color="#06B6D4" />
                  <span style={{ fontWeight: 600, color: '#FFFFFF' }}>{route.source}</span>
                  <ChevronRight size={14} color="var(--text-muted)" />
                  <span style={{ fontWeight: 600, color: '#FFFFFF' }}>{route.destination}</span>
                </div>

                <Link
                  to={`/passenger?q=${encodeURIComponent(route.routeNumber || route.name || '')}`}
                  className="btn-secondary"
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  <Bus size={16} />
                  <span>Track This Bus Live</span>
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* WHY CHOOSE SMARTTRANSIT */}
      <section id="features" style={{ maxWidth: 1380, margin: '80px auto 0', padding: '0 24px' }}>
        <div style={{ textAlign: 'center', maxWidth: 860, margin: '0 auto 48px' }}>
          <span className="badge-status badge-primary">Key Benefits</span>
          <h2 style={{ fontSize: 'clamp(1.5rem, 2.3vw, 1.95rem)', fontWeight: 800, color: '#FFFFFF', marginTop: 10, letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>
            Everything You Need for a Smooth Journey
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginTop: 8 }}>
            Simple tools designed to make public transport easy, reliable, and stress-free for daily travelers.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 24 }}>
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div key={idx} className="st-card st-card-interactive" style={{ padding: '32px 28px' }}>
                <div style={{
                  width: 48,
                  height: 48,
                  borderRadius: 'var(--radius-md)',
                  background: `${feat.color}15`,
                  border: `1px solid ${feat.color}30`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: feat.color,
                  marginBottom: 20
                }}>
                  <Icon size={24} />
                </div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#FFFFFF', marginBottom: 8 }}>
                  {feat.title}
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.938rem', lineHeight: 1.6 }}>
                  {feat.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* LIVE INTERACTIVE MAP DEMO */}
      <section style={{ maxWidth: 1380, margin: '80px auto 0', padding: '0 24px' }}>
        <div style={{
          background: 'rgba(12, 18, 34, 0.95)',
          borderRadius: 'var(--radius-xl)',
          padding: '48px 40px',
          color: '#FFFFFF',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.8)'
        }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: 36, alignItems: 'center' }}>
            {/* Left Content */}
            <div>
              <span className="badge-status badge-cyan">
                Live Map View
              </span>
              <h2 style={{ fontSize: '2rem', fontWeight: 800, marginTop: 12, lineHeight: 1.25, letterSpacing: '-0.02em' }}>
                See Buses Moving in Real-Time
              </h2>
              <p style={{ color: '#94A3B8', fontSize: '0.95rem', marginTop: 12, lineHeight: 1.6 }}>
                Open the interactive map anytime on your phone or laptop to check where the bus is and how fast it is moving toward you.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 24 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <CheckCircle2 size={18} color="#06B6D4" />
                  <span style={{ fontSize: '0.938rem', color: '#E2E8F0' }}>Live bus markers updated continuously</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <CheckCircle2 size={18} color="#06B6D4" />
                  <span style={{ fontSize: '0.938rem', color: '#E2E8F0' }}>Clear stop-by-stop route line on the map</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <CheckCircle2 size={18} color="#06B6D4" />
                  <span style={{ fontSize: '0.938rem', color: '#E2E8F0' }}>Estimated arrival time shown for every stop</span>
                </div>
              </div>

              <div style={{ marginTop: 32 }}>
                <Link
                  to="/passenger"
                  className="btn-primary"
                  style={{
                    padding: '12px 24px',
                    fontSize: '0.938rem',
                    boxShadow: '0 4px 14px rgba(37, 99, 235, 0.35)'
                  }}
                >
                  Open Live Bus Map
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>

            {/* Right Map Preview */}
            {(() => {
              const firstRoute = routes[0];
              const stops = firstRoute?.stops?.length > 1
                ? firstRoute.stops.slice().sort((a, b) => (a.sequenceOrder ?? 0) - (b.sequenceOrder ?? 0))
                : null;
              const previewCoords = stops ? stops.map((s) => [s.latitude, s.longitude]) : routeCoords;
              const startCoord = previewCoords[0];
              const midCoord = previewCoords[Math.floor(previewCoords.length / 2)];
              const endCoord = previewCoords[previewCoords.length - 1];
              const startLabel = stops ? stops[0].name : 'Amritsar Bus Stand';
              const endLabel = stops ? stops[stops.length - 1].name : 'Jalandhar Bus Stand';
              const routeLabel = firstRoute ? (firstRoute.routeNumber || firstRoute.name) : 'R-335E';

              return (
                <div style={{
                  height: 380,
                  borderRadius: 'var(--radius-lg)',
                  overflow: 'hidden',
                  border: '2px solid rgba(255, 255, 255, 0.1)',
                  boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.7)'
                }}>
                  <MapContainer
                    key={routeLabel}
                    center={midCoord}
                    zoom={stops ? 12 : 9}
                    style={{ width: '100%', height: '100%' }}
                    scrollWheelZoom={false}
                  >
                    <TileLayer
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    />
                    <Polyline positions={previewCoords} color="#3B82F6" weight={4} opacity={0.85} dashArray="8, 8" />
                    <Marker position={startCoord} icon={previewStopIcon('#10B981')}>
                      <Popup>Start: {startLabel}</Popup>
                    </Marker>
                    <Marker position={midCoord} icon={previewBusIcon}>
                      <Popup>
                        <strong>Route {routeLabel}</strong><br />
                        Heading toward {endLabel}
                      </Popup>
                    </Marker>
                    <Marker position={endCoord} icon={previewStopIcon('#EF4444')}>
                      <Popup>Destination: {endLabel}</Popup>
                    </Marker>
                  </MapContainer>
                </div>
              );
            })()}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" style={{ maxWidth: 1380, margin: '80px auto 0', padding: '0 24px' }}>
        <div style={{ textAlign: 'center', maxWidth: 640, margin: '0 auto 48px' }}>
          <span className="badge-status badge-primary">Simple 4 Steps</span>
          <h2 style={{ fontSize: '2.25rem', fontWeight: 800, color: '#FFFFFF', marginTop: 8, letterSpacing: '-0.02em' }}>
            How SmartTransit Works
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginTop: 10 }}>
            Here is how real-time tracking happens from driver to passenger in simple steps.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20 }}>
          {workflowSteps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div key={idx} className="st-card" style={{ padding: '28px 24px', position: 'relative' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <div style={{
                    width: 42,
                    height: 42,
                    borderRadius: 'var(--radius-md)',
                    background: `${step.color}15`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: step.color
                  }}>
                    <Icon size={20} />
                  </div>
                  <span style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                    {step.num}
                  </span>
                </div>

                <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: '#FFFFFF', marginBottom: 8 }}>
                  {step.title}
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.5 }}>
                  {step.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section style={{ maxWidth: 1380, margin: '80px auto', padding: '0 24px' }}>
        <div style={{
          background: 'rgba(12, 18, 34, 0.95)',
          borderRadius: 'var(--radius-xl)',
          padding: '56px 40px',
          textAlign: 'center',
          color: '#FFFFFF',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.8)'
        }}>
          <h2 style={{ fontSize: '2.25rem', fontWeight: 800, letterSpacing: '-0.02em', maxWidth: 640, margin: '0 auto 12px' }}>
            Ready to Travel Smarter?
          </h2>
          <p style={{ color: '#94A3B8', fontSize: '1.05rem', maxWidth: 540, margin: '0 auto 28px' }}>
            Track buses live, know exact arrival times, and save time every single day.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 14, flexWrap: 'wrap' }}>
            <Link to="/passenger" className="btn-primary" style={{ padding: '14px 32px', fontSize: '1rem' }}>
              <Bus size={18} />
              <span>Track Live Bus Now</span>
            </Link>
            <Link to="/register" className="btn-secondary" style={{ padding: '14px 28px', fontSize: '1rem' }}>
              Create Free Account
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
