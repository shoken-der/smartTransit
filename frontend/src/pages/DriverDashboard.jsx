import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import api from '../services/api';
import wsService from '../services/websocket';
import {
  Bus, Navigation, Play, Square, CheckCircle,
  AlertCircle, Radio, Gauge
} from 'lucide-react';

const MapRecenter = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] != null && center[1] != null) {
      map.panTo(center, { animate: true });
    }
  }, [center?.[0], center?.[1], map]);
  return null;
};

const driverBusIcon = L.divIcon({
  className: '',
  html: `
    <div style="
      width: 38px;
      height: 38px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #3B82F6, #06B6D4);
      color: #FFFFFF;
      border: 2px solid #FFFFFF;
      border-radius: 10px;
      box-shadow: 0 0 18px rgba(6,182,212,0.6);
      font-size: 17px;
    ">
      🚌
    </div>
  `,
  iconSize: [38, 38],
  iconAnchor: [19, 19]
});

const stopPinIcon = (seq) => L.divIcon({
  className: '',
  html: `
    <div style="
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      font-weight: 800;
      color: #FFFFFF;
      background: #0C1222;
      border: 2px solid #06B6D4;
      border-radius: 50%;
    ">
      ${seq}
    </div>
  `,
  iconSize: [24, 24],
  iconAnchor: [12, 12]
});

const DriverDashboard = () => {
  const [assignedBus, setAssignedBus] = useState(null);
  const [assignedRoute, setAssignedRoute] = useState(null);
  const [activeTrip, setActiveTrip] = useState(null);
  const [previousTrips, setPreviousTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [wsConnected, setWsConnected] = useState(false);
  const [statusBanner, setStatusBanner] = useState({ text: '', type: '' });

  // GPS Tracking state
  const [isTracking, setIsTracking] = useState(false);
  const [currentGps, setCurrentGps] = useState({
    latitude: 12.9770,
    longitude: 77.5720,
    speed: 38.0,
    heading: 90,
    accuracy: 4.0
  });
  const [isSimulatorMode, setIsSimulatorMode] = useState(true);
  const simulatorIntervalRef = useRef(null);
  const watchIdRef = useRef(null);
  const simProgressRef = useRef(0);

  const showBanner = (text, type = 'success') => {
    setStatusBanner({ text, type });
    setTimeout(() => setStatusBanner({ text: '', type: '' }), 5000);
  };

  const fetchDriverData = async () => {
    setLoading(true);
    try {
      const [busRes, activeTripRes, tripsRes] = await Promise.all([
        api.get('/driver/assigned-bus'),
        api.get('/driver/active-trip'),
        api.get('/driver/trips')
      ]);

      const bus = busRes.data?.data || null;
      const trip = activeTripRes.data?.data || null;
      const tripList = tripsRes.data?.data || [];

      setAssignedBus(bus);
      setActiveTrip(trip);
      setPreviousTrips(tripList);

      const routeId = trip?.routeId || bus?.routeId;
      if (routeId) {
        try {
          const routeRes = await api.get(`/routes/${routeId}`);
          const r = routeRes.data?.data || null;
          setAssignedRoute(r);
          if (r?.stops?.length > 0 && !isTracking) {
            const sorted = r.stops.slice().sort((a, b) => (a.sequenceOrder ?? 0) - (b.sequenceOrder ?? 0));
            setCurrentGps((prev) => ({
              ...prev,
              latitude: sorted[0].latitude,
              longitude: sorted[0].longitude
            }));
          }
        } catch {
          setAssignedRoute(null);
        }
      }
    } catch (err) {
      console.warn('Backend offline or error loading driver data', err);
      const isNetworkErr = !err.response || err.response.status >= 502;
      if (isNetworkErr) {
        setAssignedBus({
          id: 1,
          busNumber: 'KA-01-F-2026',
          model: 'Standard City Bus',
          capacity: 45,
          status: 'ASSIGNED',
          routeId: 1,
          routeNumber: 'R-335E'
        });
      } else {
        showBanner(err.response?.data?.message || 'Could not load driver details.', 'danger');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDriverData();
    wsService.connect(() => setWsConnected(true));

    return () => {
      stopGpsSharing();
    };
  }, []);

  const sendLocationUpdate = async (tripId, gpsData) => {
    const token = localStorage.getItem('token');
    if (!tripId || !token || token.startsWith('demo-token-')) {
      return;
    }
    try {
      await api.post('/tracking/location', {
        tripId,
        latitude: gpsData.latitude,
        longitude: gpsData.longitude,
        speed: gpsData.speed,
        heading: gpsData.heading,
        accuracy: gpsData.accuracy
      });
    } catch (err) {
      console.warn('Failed to send location to backend:', err.response?.data?.message || err.message);
    }
  };

  const handleStartTrip = async () => {
    try {
      let tripToStart = activeTrip || previousTrips.find((t) => t.status === 'PLANNED');

      if (!tripToStart) {
        if (!assignedBus) {
          showBanner('No bus is assigned to your account yet. Ask Admin to assign a bus.', 'danger');
          return;
        }
        const createRes = await api.post('/trips', {
          busId: assignedBus.id,
          driverId: assignedBus.driverId,
          routeId: assignedBus.routeId
        });
        tripToStart = createRes.data?.data;
      }

      if (!tripToStart) {
        showBanner('Unable to prepare a trip for this bus.', 'danger');
        return;
      }

      const startRes = await api.post(`/trips/${tripToStart.id}/start`);
      const started = startRes.data?.data;
      setActiveTrip(started);
      showBanner(`Trip #${started.id} started! Live GPS sharing is active.`, 'success');
      startGpsSharing(started.id, started.stops || assignedRoute?.stops);
      fetchDriverData();
    } catch (err) {
      showBanner(err.response?.data?.message || 'Failed to start trip', 'danger');
    }
  };

  const handleEndTrip = async () => {
    if (!activeTrip) return;
    try {
      stopGpsSharing();
      await api.post(`/trips/${activeTrip.id}/end`);
      setActiveTrip(null);
      simProgressRef.current = 0;
      showBanner('Trip ended and saved to your trip history.', 'success');
      fetchDriverData();
    } catch (err) {
      showBanner(err.response?.data?.message || 'Failed to end trip', 'danger');
    }
  };

  const startGpsSharing = (tripIdOverride = null, routeStopsOverride = null) => {
    const targetTripId = tripIdOverride || activeTrip?.id;
    if (!targetTripId) {
      showBanner('Start a trip first before sharing live GPS.', 'danger');
      return;
    }

    stopGpsSharing();
    setIsTracking(true);

    const rawStops = routeStopsOverride || activeTrip?.stops || assignedRoute?.stops || [];
    const sortedStops = rawStops
      .slice()
      .sort((a, b) => (a.sequenceOrder ?? 0) - (b.sequenceOrder ?? 0));

    if (isSimulatorMode) {
      const waypoints = sortedStops.length >= 2
        ? sortedStops.map((s) => [s.latitude, s.longitude])
        : [
            [12.9770, 77.5720],
            [12.9750, 77.6090],
            [12.9780, 77.6400],
            [12.9860, 77.7300]
          ];

      const publishStep = () => {
        simProgressRef.current = (simProgressRef.current + 0.04) % 1;
        const totalSegs = waypoints.length - 1;
        const scaled = simProgressRef.current * totalSegs;
        const segIdx = Math.min(Math.floor(scaled), totalSegs - 1);
        const frac = scaled - segIdx;

        const [lat1, lng1] = waypoints[segIdx];
        const [lat2, lng2] = waypoints[segIdx + 1];
        const lat = lat1 + (lat2 - lat1) * frac;
        const lng = lng1 + (lng2 - lng1) * frac;
        const speed = 36 + Math.random() * 14;
        const heading = (Math.atan2(lng2 - lng1, lat2 - lat1) * 180 / Math.PI + 360) % 360;

        const nextGps = { latitude: lat, longitude: lng, speed, heading, accuracy: 3.5 };
        setCurrentGps(nextGps);
        sendLocationUpdate(targetTripId, nextGps);
      };

      publishStep();
      simulatorIntervalRef.current = setInterval(publishStep, 2500);
    } else {
      if (!navigator.geolocation) {
        setIsTracking(false);
        showBanner('Your browser does not support GPS location. Switch to Demo GPS Mode.', 'danger');
        return;
      }

      watchIdRef.current = navigator.geolocation.watchPosition(
        (pos) => {
          const { latitude, longitude, speed, heading, accuracy } = pos.coords;
          const updated = {
            latitude,
            longitude,
            speed: speed ? speed * 3.6 : 32,
            heading: heading || 0,
            accuracy: accuracy || 5.0
          };
          setCurrentGps(updated);
          sendLocationUpdate(targetTripId, updated);
        },
        (err) => {
          console.error('GPS error:', err);
          setIsTracking(false);
          showBanner('Location permission denied or GPS unavailable. Enable GPS or use Demo GPS Mode.', 'danger');
        },
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
      );
    }
  };

  const stopGpsSharing = () => {
    setIsTracking(false);
    if (simulatorIntervalRef.current) {
      clearInterval(simulatorIntervalRef.current);
      simulatorIntervalRef.current = null;
    }
    if (watchIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  };

  const sortedRouteStops = (assignedRoute?.stops || activeTrip?.stops || [])
    .slice()
    .sort((a, b) => (a.sequenceOrder ?? 0) - (b.sequenceOrder ?? 0));

  const routePolyline = sortedRouteStops.length > 1
    ? sortedRouteStops.map((s) => [s.latitude, s.longitude])
    : [];

  const cardStyle = {
    background: 'rgba(12, 18, 34, 0.95)',
    borderRadius: 'var(--radius-xl)',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    boxShadow: '0 20px 40px -12px rgba(0, 0, 0, 0.7)'
  };

  return (
    <div style={{ background: '#070B14', minHeight: 'calc(100vh - 72px)', color: '#F8FAFC', padding: '32px 24px 72px' }}>
      <div style={{ maxWidth: 1400, margin: '0 auto' }}>

        {/* Top Header */}
        <div style={{
          ...cardStyle,
          padding: '26px 32px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 20,
          marginBottom: 24
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span className="badge-status badge-cyan">Driver Dashboard</span>
              <span className={`badge-status ${activeTrip ? 'badge-success' : 'badge-warning'}`}>
                {activeTrip ? 'Trip Active' : 'Ready to Start'}
              </span>
              <span className={`badge-status ${wsConnected ? 'badge-success' : 'badge-warning'}`}>
                {wsConnected ? 'Live Server Connected' : 'Connecting...'}
              </span>
            </div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#FFFFFF', marginTop: 8 }}>
              Driver Trip &amp; GPS Panel
            </h1>
            <p style={{ color: '#94A3B8', fontSize: '0.938rem', marginTop: 4 }}>
              Start your assigned trip and share live bus location with passengers.
            </p>
          </div>

          {/* Action Controls: Start / End Trip */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            {!activeTrip ? (
              <button
                onClick={handleStartTrip}
                className="btn-primary"
                style={{ background: '#10B981', borderColor: '#10B981', padding: '12px 24px', fontSize: '0.938rem', boxShadow: '0 4px 14px rgba(16, 185, 129, 0.35)' }}
              >
                <Play size={17} fill="#FFFFFF" />
                <span>Start Trip</span>
              </button>
            ) : (
              <button
                onClick={handleEndTrip}
                className="btn-primary"
                style={{ background: '#EF4444', borderColor: '#EF4444', padding: '12px 24px', fontSize: '0.938rem', boxShadow: '0 4px 14px rgba(239, 68, 68, 0.35)' }}
              >
                <Square size={17} fill="#FFFFFF" />
                <span>End Trip</span>
              </button>
            )}

            <button
              onClick={() => {
                if (isTracking) stopGpsSharing();
                else startGpsSharing();
              }}
              className="btn-secondary"
              style={{ padding: '12px 18px', fontSize: '0.938rem' }}
            >
              <Radio size={18} color={isTracking ? '#10B981' : '#94A3B8'} />
              <span>{isTracking ? 'Sharing GPS' : 'Share GPS'}</span>
            </button>
          </div>
        </div>

        {/* Status / Error Banner */}
        {statusBanner.text && (
          <div style={{
            padding: '12px 18px',
            borderRadius: 'var(--radius-md)',
            marginBottom: 20,
            fontSize: '0.875rem',
            fontWeight: 600,
            background: statusBanner.type === 'danger' ? 'rgba(239, 68, 68, 0.14)' : 'rgba(16, 185, 129, 0.14)',
            color: statusBanner.type === 'danger' ? '#FCA5A5' : '#34D399',
            border: `1px solid ${statusBanner.type === 'danger' ? 'rgba(239,68,68,0.3)' : 'rgba(16,185,129,0.3)'}`,
            display: 'flex',
            alignItems: 'center',
            gap: 10
          }}>
            {statusBanner.type === 'danger' ? <AlertCircle size={18} /> : <CheckCircle size={18} />}
            <span>{statusBanner.text}</span>
          </div>
        )}

        {/* 3-Column Metric Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24, marginBottom: 28 }}>

          {/* Card 1: Assigned Bus */}
          <div style={{ ...cardStyle, padding: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
              <div style={{
                width: 44, height: 44, borderRadius: 'var(--radius-md)',
                background: 'rgba(59, 130, 246, 0.15)', color: '#3B82F6',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <Bus size={22} />
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase' }}>
                  Assigned Bus
                </div>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#FFFFFF' }}>
                  {loading ? 'Loading...' : (assignedBus ? assignedBus.busNumber : 'Not Assigned')}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.875rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <span style={{ color: '#94A3B8' }}>Bus Model</span>
                <strong style={{ color: '#FFFFFF' }}>{assignedBus?.model || 'Standard City Bus'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <span style={{ color: '#94A3B8' }}>Seats</span>
                <strong style={{ color: '#FFFFFF' }}>{assignedBus?.capacity || 45} Seats</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
                <span style={{ color: '#94A3B8' }}>Bus Status</span>
                <span className="badge-status badge-success">{assignedBus?.status || 'AVAILABLE'}</span>
              </div>
            </div>
          </div>

          {/* Card 2: Live Speed & GPS */}
          <div style={{ ...cardStyle, padding: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
              <div style={{
                width: 44, height: 44, borderRadius: 'var(--radius-md)',
                background: 'rgba(6, 182, 212, 0.15)', color: '#06B6D4',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <Gauge size={22} />
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase' }}>
                  Live Speed
                </div>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#FFFFFF' }}>
                  {isTracking ? Math.round(currentGps.speed) : 0} km/h
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div style={{ background: 'rgba(17, 26, 46, 0.8)', padding: '12px 14px', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div style={{ fontSize: '0.688rem', fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase' }}>Direction</div>
                <div style={{ fontSize: '1.125rem', fontWeight: 800, color: '#FFFFFF', marginTop: 2, fontFamily: 'var(--font-mono)' }}>
                  {Math.round(currentGps.heading)}°
                </div>
              </div>
              <div style={{ background: 'rgba(17, 26, 46, 0.8)', padding: '12px 14px', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div style={{ fontSize: '0.688rem', fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase' }}>GPS Accuracy</div>
                <div style={{ fontSize: '1.125rem', fontWeight: 800, color: '#10B981', marginTop: 2, fontFamily: 'var(--font-mono)' }}>
                  ±{Math.round(currentGps.accuracy)}m
                </div>
              </div>
            </div>

            <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.813rem', color: '#94A3B8' }}>
              <span>GPS Source</span>
              <button
                onClick={() => setIsSimulatorMode(!isSimulatorMode)}
                style={{
                  background: isSimulatorMode ? 'rgba(59, 130, 246, 0.2)' : 'rgba(16, 185, 129, 0.2)',
                  color: isSimulatorMode ? '#38BDF8' : '#34D399',
                  border: `1px solid ${isSimulatorMode ? 'rgba(59,130,246,0.35)' : 'rgba(16,185,129,0.35)'}`,
                  padding: '4px 12px',
                  borderRadius: 'var(--radius-pill)',
                  fontWeight: 700,
                  fontSize: '0.75rem',
                  cursor: 'pointer'
                }}
              >
                {isSimulatorMode ? 'Demo GPS Mode' : 'Device GPS'}
              </button>
            </div>
          </div>

          {/* Card 3: Assigned Route */}
          <div style={{ ...cardStyle, padding: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
              <div style={{
                width: 44, height: 44, borderRadius: 'var(--radius-md)',
                background: 'rgba(16, 185, 129, 0.15)', color: '#10B981',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <Navigation size={22} />
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase' }}>
                  Current Trip
                </div>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#FFFFFF' }}>
                  {activeTrip ? `Trip #${activeTrip.id}` : 'No Active Trip'}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.875rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <span style={{ color: '#94A3B8' }}>Route</span>
                <strong style={{ color: '#FFFFFF' }}>
                  {activeTrip?.routeNumber || assignedBus?.routeNumber || 'Not Assigned'}
                </strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <span style={{ color: '#94A3B8' }}>Line</span>
                <strong style={{ color: '#CBD5E1', fontSize: '0.8rem' }}>
                  {(assignedRoute?.source || assignedBus?.routeSource) && (assignedRoute?.destination || assignedBus?.routeDestination)
                    ? `${assignedRoute?.source || assignedBus?.routeSource} → ${assignedRoute?.destination || assignedBus?.routeDestination}`
                    : '—'}
                </strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
                <span style={{ color: '#94A3B8' }}>Status</span>
                <span className={`badge-status ${activeTrip ? 'badge-success' : 'badge-warning'}`}>
                  {activeTrip ? activeTrip.status : 'STANDBY'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Live Map Display */}
        <div style={{ ...cardStyle, padding: 22, marginBottom: 28 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
            <h2 style={{ fontSize: '1.125rem', fontWeight: 800, color: '#FFFFFF' }}>
              Live Bus Location on Map
            </h2>
            <span style={{ fontSize: '0.813rem', color: '#38BDF8', fontFamily: 'var(--font-mono)' }}>
              {currentGps.latitude.toFixed(4)} N, {currentGps.longitude.toFixed(4)} E
            </span>
          </div>

          <div style={{ height: 380, width: '100%', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
            <MapContainer
              center={[currentGps.latitude, currentGps.longitude]}
              zoom={12}
              scrollWheelZoom={true}
              style={{ height: '100%', width: '100%' }}
            >
              <MapRecenter center={[currentGps.latitude, currentGps.longitude]} />
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {routePolyline.length > 1 && (
                <Polyline positions={routePolyline} color="#3B82F6" weight={4} opacity={0.85} />
              )}
              {sortedRouteStops.map((s, idx) => (
                <Marker key={s.id || idx} position={[s.latitude, s.longitude]} icon={stopPinIcon(s.sequenceOrder ?? idx + 1)}>
                  <Popup>
                    <strong>{s.name}</strong><br />Stop #{s.sequenceOrder ?? idx + 1}
                  </Popup>
                </Marker>
              ))}
              <Marker position={[currentGps.latitude, currentGps.longitude]} icon={driverBusIcon}>
                <Popup>
                  <strong>{assignedBus?.busNumber || 'Your Bus'}</strong><br />
                  Speed: {isTracking ? Math.round(currentGps.speed) : 0} km/h
                </Popup>
              </Marker>
            </MapContainer>
          </div>
        </div>

        {/* Previous Completed Trips Table */}
        <div style={{ ...cardStyle, padding: 24 }}>
          <h2 style={{ fontSize: '1.125rem', fontWeight: 800, color: '#FFFFFF', marginBottom: 16 }}>
            Trip History ({previousTrips.length})
          </h2>

          {previousTrips.length === 0 ? (
            <p style={{ color: '#94A3B8', fontSize: '0.875rem' }}>No trips recorded yet. Click "Start Trip" above to begin.</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="st-table">
                <thead>
                  <tr>
                    <th>Trip ID</th>
                    <th>Route</th>
                    <th>Status</th>
                    <th>Start Time</th>
                    <th>End Time</th>
                  </tr>
                </thead>
                <tbody>
                  {previousTrips.slice(0, 10).map((t) => (
                    <tr key={t.id}>
                      <td style={{ fontWeight: 700, fontFamily: 'var(--font-mono)' }}>#{t.id}</td>
                      <td>{t.routeNumber || t.routeName || 'City Route'}</td>
                      <td>
                        <span className={`badge-status ${t.status === 'COMPLETED' ? 'badge-success' : t.status === 'ACTIVE' ? 'badge-cyan' : 'badge-warning'}`}>
                          {t.status}
                        </span>
                      </td>
                      <td style={{ color: '#94A3B8' }}>{t.startTime ? new Date(t.startTime).toLocaleString() : '—'}</td>
                      <td style={{ color: '#94A3B8' }}>{t.endTime ? new Date(t.endTime).toLocaleString() : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default DriverDashboard;
