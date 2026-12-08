import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import api from '../services/api';
import wsService from '../services/websocket';
import {
  Bus, Search, Compass, AlertCircle
} from 'lucide-react';

// Recenter map smoothly when route or selected bus changes
const MapRecenter = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] != null && center[1] != null) {
      map.panTo(center, { animate: true });
    }
  }, [center?.[0], center?.[1], map]);
  return null;
};

const createBusMarker = (heading = 0) => L.divIcon({
  className: '',
  html: `
    <div style="
      width: 40px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      transform: rotate(${heading}deg);
      background: linear-gradient(135deg, #3B82F6, #06B6D4);
      color: #FFFFFF;
      border: 2px solid #FFFFFF;
      border-radius: 12px;
      box-shadow: 0 0 20px rgba(6,182,212,0.6);
      font-size: 18px;
    ">
      🚌
    </div>
  `,
  iconSize: [40, 40],
  iconAnchor: [20, 20]
});

const createStopMarker = (seq, isTerminal) => L.divIcon({
  className: '',
  html: `
    <div style="
      width: 26px;
      height: 26px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      font-weight: 800;
      color: #FFFFFF;
      background: ${isTerminal ? '#3B82F6' : '#111A2E'};
      border: 2px solid ${isTerminal ? '#60A5FA' : '#38BDF8'};
      border-radius: 50%;
      box-shadow: 0 0 10px rgba(56,189,248,0.5);
    ">
      ${seq}
    </div>
  `,
  iconSize: [26, 26],
  iconAnchor: [13, 13]
});

const getBusId = (bus) => bus?.busId ?? bus?.id ?? null;

const PassengerDashboard = () => {
  const [routes, setRoutes] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [activeBuses, setActiveBuses] = useState([]);
  const [selectedBus, setSelectedBus] = useState(null);
  const [liveLocation, setLiveLocation] = useState(null);
  const [tripEta, setTripEta] = useState(null);
  const [wsConnected, setWsConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const demoPolyline = [
    [12.9770, 77.5720],
    [12.9750, 77.6090],
    [12.9780, 77.6400],
    [12.9860, 77.7300]
  ];

  const fetchRoutes = async (query = '') => {
    try {
      setLoading(true);
      setErrorMsg('');
      const res = await api.get('/passenger/routes/search', {
        params: query ? { query } : {}
      });
      const routeList = res.data?.data || [];
      setRoutes(routeList);
      if (routeList.length > 0) {
        const nextRoute = selectedRoute
          ? routeList.find((r) => r.id === selectedRoute.id) || routeList[0]
          : routeList[0];
        handleSelectRoute(nextRoute);
      } else {
        setSelectedRoute(null);
        setActiveBuses([]);
        setSelectedBus(null);
      }
    } catch (err) {
      console.warn('Backend routes fallback', err);
      setErrorMsg('Live server is currently offline. Showing preview map.');
    } finally {
      setLoading(false);
    }
  };

  const fetchBusEta = async (busId) => {
    if (!busId) return;
    try {
      const res = await api.get(`/passenger/buses/${busId}/eta`);
      setTripEta(res.data?.data || null);
    } catch {
      setTripEta(null);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q') || '';
    if (q) setSearchQuery(q);

    fetchRoutes(q);
    wsService.connect(() => setWsConnected(true));
  }, []);

  const handleSelectRoute = async (route) => {
    setSelectedRoute(route);
    setLiveLocation(null);
    setTripEta(null);
    try {
      const busesRes = await api.get(`/passenger/routes/${route.id}/buses`);
      const bList = busesRes.data?.data || [];
      setActiveBuses(bList);
      if (bList.length > 0) {
        setSelectedBus(bList[0]);
      } else {
        setSelectedBus(null);
      }
    } catch (err) {
      console.warn('Failed to load buses for route', err);
      setActiveBuses([]);
      setSelectedBus(null);
    }
  };

  // Subscribe to real-time WebSocket location & trip status topics when a bus is selected
  useEffect(() => {
    const busId = getBusId(selectedBus);
    if (!busId) {
      setTripEta(null);
      setLiveLocation(null);
      return;
    }

    // Seed initial position if bus already has GPS coordinates from DB
    if (selectedBus.currentLatitude && selectedBus.currentLongitude) {
      setLiveLocation({
        latitude: selectedBus.currentLatitude,
        longitude: selectedBus.currentLongitude,
        speed: selectedBus.currentSpeed,
        heading: selectedBus.currentHeading
      });
    } else {
      setLiveLocation(null);
    }

    if (selectedBus.tripStatus === 'ACTIVE' || selectedBus.activeTripId) {
      fetchBusEta(busId);
    } else {
      setTripEta(null);
    }

    const locTopic = `/topic/bus/${busId}`;
    const statusTopic = `/topic/bus/${busId}/status`;

    wsService.subscribe(locTopic, (update) => {
      if (update && update.latitude != null && update.longitude != null) {
        setLiveLocation(update);
        fetchBusEta(busId);
      }
    });

    wsService.subscribe(statusTopic, () => {
      if (selectedRoute) {
        handleSelectRoute(selectedRoute);
      }
    });

    return () => {
      wsService.unsubscribe(locTopic);
      wsService.unsubscribe(statusTopic);
    };
  }, [getBusId(selectedBus)]);

  const sortedStops = selectedRoute?.stops
    ? selectedRoute.stops
        .slice()
        .sort((a, b) => (a.sequenceOrder ?? a.stopOrder ?? 0) - (b.sequenceOrder ?? b.stopOrder ?? 0))
    : [];

  const polylineCoords = sortedStops.length > 1
    ? sortedStops.map((s) => [s.latitude, s.longitude])
    : demoPolyline;

  const currentBusPos = liveLocation?.latitude != null
    ? [liveLocation.latitude, liveLocation.longitude]
    : selectedBus?.currentLatitude != null
    ? [selectedBus.currentLatitude, selectedBus.currentLongitude]
    : tripEta?.currentLatitude != null
    ? [tripEta.currentLatitude, tripEta.currentLongitude]
    : sortedStops[0]
    ? [sortedStops[0].latitude, sortedStops[0].longitude]
    : demoPolyline[0];

  const isBusInTransit = selectedBus?.tripStatus === 'ACTIVE' || Boolean(liveLocation);
  const displaySpeed = liveLocation?.speed != null
    ? Math.round(liveLocation.speed)
    : tripEta?.currentSpeed != null
    ? Math.round(tripEta.currentSpeed)
    : selectedBus?.currentSpeed != null
    ? Math.round(selectedBus.currentSpeed)
    : 0;

  return (
    <div style={{ background: '#070B14', minHeight: 'calc(100vh - 72px)', color: '#F8FAFC', padding: '32px 24px 80px' }}>
      <div style={{ maxWidth: 1400, margin: '0 auto' }}>

        {/* Top Header Card */}
        <div style={{
          background: 'rgba(12, 18, 34, 0.95)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderRadius: 'var(--radius-xl)',
          padding: '26px 32px',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.8)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 20,
          marginBottom: 24
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span className="badge-status badge-cyan">Live Bus Tracker</span>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: '0.75rem',
                fontWeight: 700,
                color: wsConnected ? '#10B981' : '#F59E0B',
                background: wsConnected ? 'rgba(16, 185, 129, 0.12)' : 'rgba(245, 158, 11, 0.12)',
                padding: '3px 10px',
                borderRadius: '9999px',
                border: `1px solid ${wsConnected ? 'rgba(16, 185, 129, 0.3)' : 'rgba(245, 158, 11, 0.3)'}`
              }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: wsConnected ? '#10B981' : '#F59E0B' }} />
                {wsConnected ? 'Live Updates Connected' : 'Connecting to Live Server...'}
              </div>
            </div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#FFFFFF', marginTop: 8 }}>
              Real-Time Public Bus Locator
            </h1>
            <p style={{ color: '#94A3B8', fontSize: '0.938rem', marginTop: 4 }}>
              Select a bus route to track live movement, upcoming stops, and arrival estimates.
            </p>
          </div>

          {/* Search Box */}
          <div style={{ display: 'flex', gap: 10, width: '100%', maxWidth: 420 }}>
            <div style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              background: 'rgba(17, 26, 46, 0.8)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: 'var(--radius-md)',
              padding: '10px 16px'
            }}>
              <Search size={18} color="#06B6D4" />
              <input
                type="text"
                placeholder="Search route, city, or stop..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && fetchRoutes(searchQuery)}
                style={{
                  border: 'none',
                  outline: 'none',
                  background: 'transparent',
                  width: '100%',
                  fontSize: '0.875rem',
                  fontFamily: 'inherit',
                  color: '#FFFFFF'
                }}
              />
            </div>
            <button
              onClick={() => fetchRoutes(searchQuery)}
              className="btn-primary"
              style={{ padding: '10px 20px', fontSize: '0.875rem', whiteSpace: 'nowrap' }}
            >
              {loading ? 'Searching...' : 'Search'}
            </button>
          </div>
        </div>

        {/* Status / Offline Notice */}
        {errorMsg && (
          <div style={{
            padding: '12px 18px',
            borderRadius: 'var(--radius-md)',
            marginBottom: 20,
            fontSize: '0.875rem',
            fontWeight: 600,
            background: 'rgba(245, 158, 11, 0.12)',
            color: '#FCD34D',
            border: '1px solid rgba(245, 158, 11, 0.25)',
            display: 'flex',
            alignItems: 'center',
            gap: 10
          }}>
            <AlertCircle size={18} />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Route Filter Pills */}
        {routes.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, overflowX: 'auto', paddingBottom: 12, marginBottom: 20 }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#94A3B8', letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>
              Select Route:
            </span>
            {routes.map((r) => {
              const isSelected = selectedRoute?.id === r.id;
              return (
                <button
                  key={r.id}
                  onClick={() => handleSelectRoute(r)}
                  style={{
                    padding: '8px 18px',
                    borderRadius: '9999px',
                    border: isSelected ? '1px solid #3B82F6' : '1px solid rgba(255, 255, 255, 0.1)',
                    background: isSelected ? 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)' : 'rgba(12, 18, 34, 0.8)',
                    color: '#FFFFFF',
                    fontSize: '0.813rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.2s ease',
                    boxShadow: isSelected ? '0 0 16px rgba(59, 130, 246, 0.4)' : 'none'
                  }}
                >
                  {r.routeNumber || r.name} ({r.source} → {r.destination})
                </button>
              );
            })}
          </div>
        )}

        {/* Main Grid: Interactive Map (Left) + Bus Info & Stop Sequence (Right) */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 24, alignItems: 'stretch' }}>

          {/* Map Card (takes wider space on desktop via gridColumn if needed; keep responsive 2fr/1fr cleanly) */}
          <div className="st-card passenger-map-col" style={{ padding: 18, background: 'rgba(12, 18, 34, 0.95)', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, padding: '0 6px', flexWrap: 'wrap', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Compass size={20} color="#06B6D4" />
                <span style={{ fontSize: '1rem', fontWeight: 700, color: '#FFFFFF' }}>
                  {selectedRoute ? `${selectedRoute.routeNumber || selectedRoute.name} • ${selectedRoute.source} → ${selectedRoute.destination}` : 'Regional Transit Map'}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: '0.813rem', color: '#94A3B8' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#3B82F6' }} />
                  Bus
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#06B6D4' }} />
                  Route Line
                </span>
              </div>
            </div>

            <div style={{ flex: 1, minHeight: 520, width: '100%', borderRadius: 'var(--radius-lg)', overflow: 'hidden', position: 'relative' }}>
              <MapContainer
                center={currentBusPos}
                zoom={12}
                scrollWheelZoom={true}
                style={{ height: '100%', width: '100%' }}
              >
                <MapRecenter center={currentBusPos} />
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <Polyline positions={polylineCoords} color="#3B82F6" weight={5} opacity={0.85} />

                {sortedStops.map((stop, sIdx) => {
                  const isTerminal = sIdx === 0 || sIdx === sortedStops.length - 1;
                  return (
                    <Marker
                      key={stop.id || sIdx}
                      position={[stop.latitude, stop.longitude]}
                      icon={createStopMarker(stop.sequenceOrder ?? stop.stopOrder ?? sIdx + 1, isTerminal)}
                    >
                      <Popup>
                        <strong>{stop.name}</strong><br />
                        Stop #{stop.sequenceOrder ?? stop.stopOrder ?? sIdx + 1}
                      </Popup>
                    </Marker>
                  );
                })}

                <Marker
                  position={currentBusPos}
                  icon={createBusMarker(liveLocation?.heading ?? selectedBus?.currentHeading ?? 0)}
                >
                  <Popup>
                    <strong>Bus {selectedBus?.busNumber || 'Preview'}</strong><br />
                    {selectedBus?.driverName ? <>Driver: {selectedBus.driverName}<br /></> : null}
                    Speed: {displaySpeed} km/h<br />
                    Status: {isBusInTransit ? 'Live on Route' : 'Scheduled'}
                  </Popup>
                </Marker>
              </MapContainer>

              {/* Floating Speed & Vehicle Tag on Map */}
              <div style={{
                position: 'absolute',
                top: 16,
                right: 16,
                background: 'rgba(12, 18, 34, 0.92)',
                backdropFilter: 'blur(16px)',
                borderRadius: 'var(--radius-md)',
                padding: '12px 18px',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                boxShadow: '0 10px 25px rgba(0, 0, 0, 0.6)',
                zIndex: 1000,
                minWidth: 195
              }}>
                <div style={{ fontSize: '0.688rem', fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  {isBusInTransit ? 'Live Bus' : 'Assigned Bus'}
                </div>
                <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#38BDF8', marginTop: 2 }}>
                  {selectedBus?.busNumber || 'No Active Bus'}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 6, fontSize: '0.75rem', color: '#94A3B8' }}>
                  <div>Speed: <strong style={{ color: '#FFFFFF' }}>{displaySpeed} km/h</strong></div>
                  <div>
                    {tripEta?.etaAvailable && tripEta?.nextStopEtaMinutes != null ? (
                      <>Next: <strong style={{ color: '#10B981' }}>{tripEta.nextStopEtaMinutes} min</strong></>
                    ) : (
                      <>Status: <strong style={{ color: isBusInTransit ? '#10B981' : '#F59E0B' }}>{isBusInTransit ? 'Live' : 'Standby'}</strong></>
                    )}
                  </div>
                </div>
                {tripEta?.nextStopName && (
                  <div style={{ fontSize: '0.72rem', color: '#CBD5E1', marginTop: 6 }}>
                    Next Stop: <strong style={{ color: '#FFFFFF' }}>{tripEta.nextStopName}</strong>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Active Buses & Stop Progression */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, height: '100%' }}>

            {/* Active Bus List on this Route */}
            <div className="st-card" style={{ padding: 22, background: 'rgba(12, 18, 34, 0.95)', flex: 1, overflowY: 'auto' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#FFFFFF', marginBottom: 14 }}>
                Buses on this Route ({activeBuses.length})
              </h3>

              {activeBuses.length === 0 ? (
                <div style={{ padding: '20px 0', textAlign: 'center', color: '#94A3B8', fontSize: '0.875rem' }}>
                  <Bus size={32} color="#64748B" style={{ margin: '0 auto 8px' }} />
                  No buses assigned to this route yet.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {activeBuses.map((bus) => {
                    const bId = getBusId(bus);
                    const isBusActive = getBusId(selectedBus) === bId;
                    const isLive = bus.tripStatus === 'ACTIVE';
                    return (
                      <div
                        key={bId}
                        onClick={() => setSelectedBus(bus)}
                        style={{
                          padding: '14px 18px',
                          borderRadius: 'var(--radius-md)',
                          border: isBusActive ? '1px solid #3B82F6' : '1px solid rgba(255, 255, 255, 0.08)',
                          background: isBusActive ? 'rgba(59, 130, 246, 0.15)' : 'rgba(17, 26, 46, 0.6)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 10,
                          transition: 'all 0.2s ease'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <div style={{
                            width: 36,
                            height: 36,
                            borderRadius: 10,
                            background: isBusActive ? '#3B82F6' : 'rgba(255, 255, 255, 0.05)',
                            color: '#FFFFFF',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}>
                            <Bus size={18} />
                          </div>
                          <div>
                            <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#FFFFFF' }}>
                              {bus.busNumber}
                            </div>
                            <div style={{ fontSize: '0.75rem', color: '#94A3B8' }}>
                              {bus.capacity} Seats • {bus.driverName || bus.model || 'City Bus'}
                            </div>
                          </div>
                        </div>

                        <span className={`badge-status ${isLive ? 'badge-success' : 'badge-warning'}`}>
                          {isLive ? 'Live' : 'Standby'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Stop Sequence & Timing */}
            {selectedRoute && (
              <div className="st-card" style={{ padding: 22, background: 'rgba(12, 18, 34, 0.95)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#FFFFFF' }}>
                    Route Stops &amp; Arrival Times
                  </h3>
                  <span style={{ fontSize: '0.75rem', color: '#94A3B8', fontWeight: 600 }}>
                    {sortedStops.length} stops
                  </span>
                </div>

                {sortedStops.length === 0 ? (
                  <p style={{ color: '#94A3B8', fontSize: '0.875rem' }}>No stops logged for this line.</p>
                ) : (
                  <div style={{ position: 'relative', paddingLeft: 24 }}>
                    <div style={{
                      position: 'absolute',
                      left: 9,
                      top: 10,
                      bottom: 10,
                      width: 2,
                      background: 'linear-gradient(to bottom, #3B82F6, #06B6D4)'
                    }} />

                    {sortedStops.map((stop, sIdx) => {
                      const isFirst = sIdx === 0;
                      const isLast = sIdx === sortedStops.length - 1;
                      const stopEta = tripEta?.stops?.find((se) => se.stopId === stop.id);
                      const isApproaching = stopEta ? stopEta.status === 'APPROACHING' : false;
                      const isPassed = stopEta?.status === 'PASSED';

                      return (
                        <div key={stop.id || sIdx} style={{ position: 'relative', marginBottom: 18 }}>
                          <div style={{
                            position: 'absolute',
                            left: -24 + 5,
                            top: 4,
                            width: 10,
                            height: 10,
                            borderRadius: '50%',
                            background: isPassed ? '#10B981' : isApproaching ? '#06B6D4' : '#111A2E',
                            border: `2px solid ${isPassed ? '#10B981' : isApproaching ? '#06B6D4' : '#64748B'}`,
                            boxShadow: isApproaching ? '0 0 8px #06B6D4' : 'none'
                          }} />

                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                            <div>
                              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: isPassed ? '#94A3B8' : '#FFFFFF' }}>
                                {stop.name}
                              </div>
                              <div style={{ fontSize: '0.72rem', color: '#94A3B8' }}>
                                {isFirst ? 'Start Terminal' : isLast ? 'Final Stop' : `Stop #${stop.sequenceOrder ?? stop.stopOrder ?? sIdx + 1}`}
                                {stopEta?.distanceKm != null ? ` • ${stopEta.distanceKm.toFixed(1)} km` : ''}
                              </div>
                            </div>

                            {stopEta ? (
                              <span style={{
                                fontSize: '0.75rem',
                                fontWeight: 700,
                                color: isPassed ? '#10B981' : '#38BDF8',
                                background: isPassed ? 'rgba(16, 185, 129, 0.12)' : 'rgba(56, 189, 248, 0.12)',
                                border: `1px solid ${isPassed ? 'rgba(16, 185, 129, 0.3)' : 'rgba(56, 189, 248, 0.3)'}`,
                                padding: '3px 8px',
                                borderRadius: '9999px',
                                whiteSpace: 'nowrap'
                              }}>
                                {isPassed ? 'Passed' : stopEta.estimatedMinutes != null ? `~${stopEta.estimatedMinutes} min` : stopEta.status}
                              </span>
                            ) : (
                              <span style={{ fontSize: '0.72rem', color: '#64748B', fontFamily: 'var(--font-mono)' }}>
                                #{stop.sequenceOrder ?? stop.stopOrder ?? sIdx + 1}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

      </div>

      <style>{`
        @media (min-width: 1024px) {
          .passenger-map-col {
            grid-column: span 1;
          }
        }
      `}</style>
    </div>
  );
};

export default PassengerDashboard;
