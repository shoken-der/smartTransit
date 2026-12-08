import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { Route as RouteIcon, MapPin, Search, ArrowRight, Bus, Clock, ChevronRight } from 'lucide-react';

const RoutesPage = () => {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedRoute, setSelectedRoute] = useState(null);

  useEffect(() => {
    fetchRoutes();
  }, []);

  const fetchRoutes = async () => {
    try {
      setLoading(true);
      const res = await api.get('/passenger/routes/search?q=');
      if (res.data && res.data.data) {
        setRoutes(res.data.data);
        if (res.data.data.length > 0) {
          setSelectedRoute(res.data.data[0]);
        }
      }
    } catch (err) {
      console.warn('Failed to load routes from backend, loading fallback lines', err);
      const demoRoutes = [
        {
          id: 1,
          routeNumber: 'Route 101 - Amritsar Express',
          name: 'Amritsar Express',
          source: 'Amritsar Bus Stand',
          destination: 'Jalandhar City Center',
          stops: [
            { id: 1, name: 'Amritsar Bus Stand', sequenceOrder: 1, latitude: 31.6340, longitude: 74.8723 },
            { id: 2, name: 'Beas Junction', sequenceOrder: 2, latitude: 31.5160, longitude: 75.1720 },
            { id: 3, name: 'Kartarpur Stop', sequenceOrder: 3, latitude: 31.4390, longitude: 75.3850 },
            { id: 4, name: 'Jalandhar City Center', sequenceOrder: 4, latitude: 31.3260, longitude: 75.5762 }
          ]
        },
        {
          id: 2,
          routeNumber: 'Route 204 - Phagwara Link',
          name: 'Phagwara Link',
          source: 'Jalandhar Bus Stand',
          destination: 'Phagwara Main Stand',
          stops: [
            { id: 5, name: 'Jalandhar Bus Stand', sequenceOrder: 1, latitude: 31.3260, longitude: 75.5762 },
            { id: 6, name: 'LPU Gate 1', sequenceOrder: 2, latitude: 31.2530, longitude: 75.7040 },
            { id: 7, name: 'Phagwara Main Stand', sequenceOrder: 3, latitude: 31.2240, longitude: 75.7708 }
          ]
        }
      ];
      setRoutes(demoRoutes);
      setSelectedRoute(demoRoutes[0]);
    } finally {
      setLoading(false);
    }
  };

  const filteredRoutes = routes.filter(r =>
    (r.routeNumber || r.name)?.toLowerCase().includes(search.toLowerCase()) ||
    r.source?.toLowerCase().includes(search.toLowerCase()) ||
    r.destination?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ background: '#070B14', minHeight: 'calc(100vh - 72px)', color: '#F8FAFC', padding: '36px 24px 80px' }}>
      <div style={{ maxWidth: 1380, margin: '0 auto' }}>

        {/* Header */}
        <div style={{ marginBottom: 28 }}>
          <span className="badge-status badge-cyan">Bus Network</span>
          <h1 style={{ fontSize: '1.9rem', fontWeight: 800, color: '#FFFFFF', marginTop: 8 }}>
            Bus Routes &amp; Stops
          </h1>
          <p style={{ color: '#94A3B8', fontSize: '0.95rem', marginTop: 4 }}>
            Explore scheduled bus lines, city stops, and transfer stations.
          </p>
        </div>

        {/* Search Bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 32 }}>
          <div style={{
            background: 'rgba(12, 18, 34, 0.95)',
            padding: '11px 18px',
            borderRadius: '14px',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            width: 340
          }}>
            <Search size={18} color="#06B6D4" />
            <input
              type="text"
              placeholder="Search route or stop..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchRoutes()}
              style={{
                border: 'none',
                outline: 'none',
                fontSize: '0.875rem',
                width: '100%',
                fontFamily: 'inherit',
                color: '#FFFFFF',
                background: 'transparent'
              }}
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', fontSize: '0.813rem', fontWeight: 600, padding: 0 }}
              >
                ✕
              </button>
            )}
          </div>
          <button
            onClick={() => fetchRoutes()}
            className="btn-primary"
            style={{ height: 42, padding: '0 14px', fontSize: '0.813rem', borderRadius: '14px' }}
          >
            Search
          </button>
        </div>

        {/* Main Grid: Route List (Left) + Route Details (Right) */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 24, alignItems: 'stretch' }}>

          {/* Left: Route List */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: 16, color: '#FFFFFF' }}>
              Available Lines ({filteredRoutes.length})
            </h2>

            {loading ? (
              <div style={{ padding: 40, textAlign: 'center', background: 'rgba(12, 18, 34, 0.8)', borderRadius: 'var(--radius-lg)', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                <div style={{ display: 'inline-block', width: 28, height: 28, border: '3px solid rgba(255,255,255,0.1)', borderTopColor: '#3B82F6', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                <p style={{ marginTop: 12, color: '#94A3B8', fontSize: '0.875rem' }}>Loading routes...</p>
              </div>
            ) : filteredRoutes.length === 0 ? (
              <div className="st-card" style={{ flex: 1, padding: 36, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <RouteIcon size={40} color="#64748B" style={{ margin: '0 auto 12px' }} />
                <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>No routes found</h3>
                <p style={{ color: '#94A3B8', fontSize: '0.875rem', marginTop: 4 }}>
                  Try a different search query.
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {filteredRoutes.map((route) => {
                  const isSelected = selectedRoute?.id === route.id;
                  return (
                    <div
                      key={route.id}
                      onClick={() => setSelectedRoute(route)}
                      className="st-card st-card-interactive"
                      style={{
                        padding: '18px 20px',
                        cursor: 'pointer',
                        borderColor: isSelected ? '#3B82F6' : 'rgba(255, 255, 255, 0.08)',
                        background: isSelected ? 'rgba(59, 130, 246, 0.15)' : 'rgba(12, 18, 34, 0.95)',
                        boxShadow: isSelected ? '0 0 16px rgba(59, 130, 246, 0.3)' : 'none'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{
                              background: '#3B82F6',
                              color: '#FFFFFF',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              padding: '3px 8px',
                              borderRadius: 'var(--radius-sm)'
                            }}>
                              {route.id ? `LINE #${route.id}` : 'ROUTE'}
                            </span>
                            <span style={{ fontSize: '1.05rem', fontWeight: 800, color: '#FFFFFF' }}>
                              {route.routeNumber || route.name}
                            </span>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10, fontSize: '0.875rem', color: '#94A3B8' }}>
                            <MapPin size={15} color="#06B6D4" />
                            <span style={{ fontWeight: 600, color: '#FFFFFF' }}>{route.source}</span>
                            <ChevronRight size={14} color="#64748B" />
                            <span style={{ fontWeight: 600, color: '#FFFFFF' }}>{route.destination}</span>
                          </div>
                        </div>

                        <span style={{
                          fontSize: '0.813rem',
                          fontWeight: 700,
                          color: '#38BDF8',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 4
                        }}>
                          {route.stops?.length || 0} stops
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Selected Route Detail & Stop List */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {/* Spacer heading to match left column's "Available Lines" title height */}
            <h2 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: 16, color: '#FFFFFF', visibility: 'hidden', userSelect: 'none' }}>
              &nbsp;
            </h2>
            {selectedRoute ? (
              <div className="st-card" style={{ padding: 28, background: 'rgba(12, 18, 34, 0.95)', position: 'sticky', top: 96 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: 20 }}>
                  <div>
                    <span className="badge-status badge-cyan">Selected Line</span>
                    <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginTop: 8, color: '#FFFFFF' }}>
                      {selectedRoute.routeNumber || selectedRoute.name}
                    </h2>
                    <p style={{ color: '#94A3B8', fontSize: '0.875rem', marginTop: 4 }}>
                      From <strong style={{ color: '#FFFFFF' }}>{selectedRoute.source}</strong> to <strong style={{ color: '#FFFFFF' }}>{selectedRoute.destination}</strong>
                    </p>
                  </div>

                  <Link
                    to={`/passenger?q=${encodeURIComponent(selectedRoute.routeNumber || selectedRoute.name || '')}`}
                    className="btn-primary"
                    style={{ padding: '8px 18px', fontSize: '0.875rem' }}
                  >
                    <Bus size={16} />
                    <span>Track Live</span>
                  </Link>
                </div>

                {/* Stops Timeline */}
                <div style={{ marginTop: 24 }}>
                  <h3 style={{ fontSize: '0.875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#94A3B8', marginBottom: 16 }}>
                    Stops on this Line ({selectedRoute.stops?.length || 0})
                  </h3>

                  {(!selectedRoute.stops || selectedRoute.stops.length === 0) ? (
                    <p style={{ color: '#64748B', fontSize: '0.875rem' }}>No stops recorded for this line.</p>
                  ) : (
                    <div style={{ position: 'relative', paddingLeft: 28 }}>
                      <div style={{
                        position: 'absolute',
                        left: 11,
                        top: 14,
                        bottom: 14,
                        width: 2,
                        background: 'linear-gradient(to bottom, #3B82F6, #06B6D4)'
                      }} />

                      {selectedRoute.stops
                        .slice()
                        .sort((a, b) => (a.sequenceOrder ?? a.stopOrder ?? 0) - (b.sequenceOrder ?? b.stopOrder ?? 0))
                        .map((stop, sIdx) => {
                          const isTerminal = sIdx === 0 || sIdx === (selectedRoute.stops.length - 1);
                          return (
                            <div key={stop.id || sIdx} style={{ position: 'relative', marginBottom: 20 }}>
                              <div style={{
                                position: 'absolute',
                                left: -28 + 6,
                                top: 4,
                                width: 12,
                                height: 12,
                                borderRadius: '50%',
                                background: isTerminal ? '#06B6D4' : '#111A2E',
                                border: `2px solid ${isTerminal ? '#06B6D4' : '#64748B'}`,
                                boxShadow: isTerminal ? '0 0 10px rgba(6,182,212,0.6)' : 'none'
                              }} />

                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                  <span style={{ fontWeight: isTerminal ? 800 : 600, color: '#FFFFFF', fontSize: '0.938rem' }}>
                                    {stop.name}
                                  </span>
                                  {isTerminal && (
                                    <span style={{ marginLeft: 8, fontSize: '0.688rem', fontWeight: 700, background: 'rgba(6, 182, 212, 0.2)', color: '#38BDF8', padding: '2px 6px', borderRadius: 4 }}>
                                      {sIdx === 0 ? 'START' : 'DESTINATION'}
                                    </span>
                                  )}
                                </div>
                                <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: '#64748B' }}>
                                  #{stop.sequenceOrder ?? stop.stopOrder ?? sIdx + 1}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="st-card" style={{ flex: 1, padding: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
                <p style={{ color: '#94A3B8' }}>Select a route to view stop information.</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default RoutesPage;
