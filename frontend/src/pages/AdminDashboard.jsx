import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import api from '../services/api';
import wsService from '../services/websocket';
import {
  Bus, Users, MapPin, Navigation, Plus, RefreshCw, CheckCircle,
  AlertCircle, LayoutDashboard, Map, Activity, Trash2, CalendarClock, Play, Square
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

const monitoringBusIcon = L.divIcon({
  className: '',
  html: `
    <div style="
      width: 36px;
      height: 36px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #3B82F6, #06B6D4);
      color: #FFFFFF;
      border: 2px solid #FFFFFF;
      border-radius: 10px;
      box-shadow: 0 0 16px rgba(6,182,212,0.6);
      font-size: 16px;
    ">
      🚌
    </div>
  `,
  iconSize: [36, 36],
  iconAnchor: [18, 18]
});

const isOfflineError = (err) => !err?.response || err.response.status >= 502;

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [activeNav, setActiveNav] = useState('overview'); // 'overview' | 'buses' | 'drivers' | 'routes' | 'trips' | 'map'
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState({ text: '', type: '' });

  const [buses, setBuses] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [trips, setTrips] = useState([]);
  const [liveBusLocations, setLiveBusLocations] = useState({}); // busId -> { latitude, longitude, speed, busNumber }
  const [tripFilter, setTripFilter] = useState('ALL'); // 'ALL' | 'ACTIVE' | 'PLANNED' | 'COMPLETED'
  const [selectedRouteForStops, setSelectedRouteForStops] = useState(null);

  // Forms
  const [newBus, setNewBus] = useState({
    busNumber: '',
    capacity: 45,
    model: 'Standard City Bus',
    licensePlate: '',
    driverId: '',
    routeId: ''
  });
  const [newDriver, setNewDriver] = useState({ name: '', email: '', password: '', phone: '' });
  const [newRoute, setNewRoute] = useState({
    routeNumber: '',
    source: '',
    destination: '',
    totalDistanceKm: '',
    estimatedDurationMinutes: ''
  });
  const [newStop, setNewStop] = useState({
    name: '',
    latitude: '',
    longitude: '',
    sequenceOrder: 1
  });
  const [newTrip, setNewTrip] = useState({
    busId: '',
    driverId: '',
    routeId: ''
  });

  const showMsg = (text, type = 'success') => {
    setActionMessage({ text, type });
    setTimeout(() => setActionMessage({ text: '', type: '' }), 4500);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsRes, busesRes, driversRes, routesRes, tripsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/buses'),
        api.get('/admin/drivers'),
        api.get('/routes'),
        api.get('/trips')
      ]);

      const routeList = routesRes.data?.data || [];
      const busList = busesRes.data?.data || [];
      const driverList = driversRes.data?.data || [];
      const tripList = tripsRes.data?.data || [];

      setStats(statsRes.data?.data || null);
      setBuses(busList);
      setDrivers(driverList);
      setRoutes(routeList);
      setTrips(tripList);

      if (routeList.length > 0) {
        setSelectedRouteForStops((prev) => {
          if (!prev) return routeList[0];
          return routeList.find((r) => r.id === prev.id) || routeList[0];
        });
      } else {
        setSelectedRouteForStops(null);
      }

      // Fetch latest known GPS coordinates for buses
      const locMap = {};
      await Promise.all(
        busList.map(async (b) => {
          try {
            const locRes = await api.get(`/tracking/bus/${b.id}`);
            if (locRes.data?.data) {
              locMap[b.id] = locRes.data.data;
            }
          } catch {
            // ignore missing coordinates
          }
        })
      );
      setLiveBusLocations(locMap);
    } catch (err) {
      if (isOfflineError(err)) {
        showMsg('Live backend is offline. Showing preview mode.', 'danger');
      } else {
        showMsg(err.response?.data?.message || 'Failed to load admin data.', 'danger');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    wsService.connect(() => {
      wsService.subscribe('/topic/buses/live', (loc) => {
        if (loc && loc.busId != null && loc.latitude != null) {
          setLiveBusLocations((prev) => ({
            ...prev,
            [loc.busId]: loc
          }));
        }
      });
    });

    return () => {
      wsService.unsubscribe('/topic/buses/live');
    };
  }, []);

  // FR-04: Add Bus
  const handleAddBus = async (e) => {
    e.preventDefault();
    const payload = {
      busNumber: newBus.busNumber.trim(),
      capacity: parseInt(newBus.capacity, 10) || 45,
      model: newBus.model || 'Standard City Bus',
      licensePlate: newBus.licensePlate || newBus.busNumber.trim(),
      driverId: newBus.driverId ? parseInt(newBus.driverId, 10) : null,
      routeId: newBus.routeId ? parseInt(newBus.routeId, 10) : null
    };
    try {
      await api.post('/buses', payload);
      showMsg(`Bus ${payload.busNumber} added successfully!`);
      setNewBus({ busNumber: '', capacity: 45, model: 'Standard City Bus', licensePlate: '', driverId: '', routeId: '' });
      loadData();
    } catch (err) {
      showMsg(err.response?.data?.message || 'Failed to add bus', 'danger');
    }
  };

  // FR-04: Delete Bus
  const handleDeleteBus = async (busId) => {
    try {
      await api.delete(`/buses/${busId}`);
      showMsg('Bus removed successfully.');
      loadData();
    } catch (err) {
      showMsg(err.response?.data?.message || 'Failed to remove bus', 'danger');
    }
  };

  // FR-08: Assign Driver or Route to Bus
  const handleAssignDriverToBus = async (busId, driverId) => {
    if (!driverId) return;
    try {
      await api.post(`/buses/${busId}/assign-driver/${driverId}`);
      showMsg('Driver assigned to bus!');
      loadData();
    } catch (err) {
      showMsg(err.response?.data?.message || 'Failed to assign driver', 'danger');
    }
  };

  const handleAssignRouteToBus = async (busId, routeId) => {
    if (!routeId) return;
    try {
      await api.post(`/buses/${busId}/assign-route/${routeId}`);
      showMsg('Route assigned to bus!');
      loadData();
    } catch (err) {
      showMsg(err.response?.data?.message || 'Failed to assign route', 'danger');
    }
  };

  // FR-05: Add & Delete Driver
  const handleAddDriver = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/drivers', newDriver);
      showMsg(`Driver ${newDriver.name} registered!`);
      setNewDriver({ name: '', email: '', password: '', phone: '' });
      loadData();
    } catch (err) {
      showMsg(err.response?.data?.message || 'Failed to register driver', 'danger');
    }
  };

  const handleDeleteDriver = async (driverId) => {
    try {
      await api.delete(`/admin/drivers/${driverId}`);
      showMsg('Driver account removed.');
      loadData();
    } catch (err) {
      showMsg(err.response?.data?.message || 'Failed to remove driver', 'danger');
    }
  };

  // FR-06: Add & Delete Route
  const handleAddRoute = async (e) => {
    e.preventDefault();
    const payload = {
      routeNumber: newRoute.routeNumber.trim(),
      source: newRoute.source.trim(),
      destination: newRoute.destination.trim(),
      totalDistanceKm: newRoute.totalDistanceKm ? parseFloat(newRoute.totalDistanceKm) : null,
      estimatedDurationMinutes: newRoute.estimatedDurationMinutes ? parseInt(newRoute.estimatedDurationMinutes, 10) : null
    };
    try {
      await api.post('/routes', payload);
      showMsg(`Route ${payload.routeNumber} created!`);
      setNewRoute({ routeNumber: '', source: '', destination: '', totalDistanceKm: '', estimatedDurationMinutes: '' });
      loadData();
    } catch (err) {
      showMsg(err.response?.data?.message || 'Failed to create route', 'danger');
    }
  };

  const handleDeleteRoute = async (routeId) => {
    try {
      await api.delete(`/routes/${routeId}`);
      showMsg('Route deleted.');
      loadData();
    } catch (err) {
      showMsg(err.response?.data?.message || 'Failed to delete route', 'danger');
    }
  };

  // FR-07: Add & Delete Stop
  const handleAddStop = async (e) => {
    e.preventDefault();
    if (!selectedRouteForStops) {
      showMsg('Select a route first to add a stop.', 'danger');
      return;
    }
    const payload = {
      name: newStop.name.trim(),
      latitude: parseFloat(newStop.latitude),
      longitude: parseFloat(newStop.longitude),
      sequenceOrder: parseInt(newStop.sequenceOrder, 10) || 1,
      routeId: selectedRouteForStops.id
    };
    try {
      await api.post('/stops', payload);
      showMsg(`Stop "${payload.name}" added to ${selectedRouteForStops.routeNumber || selectedRouteForStops.name}!`);
      setNewStop({
        name: '',
        latitude: '',
        longitude: '',
        sequenceOrder: (selectedRouteForStops.stops?.length || 0) + 2
      });
      loadData();
    } catch (err) {
      showMsg(err.response?.data?.message || 'Failed to add stop', 'danger');
    }
  };

  const handleDeleteStop = async (stopId) => {
    try {
      await api.delete(`/stops/${stopId}`);
      showMsg('Stop removed.');
      loadData();
    } catch (err) {
      showMsg(err.response?.data?.message || 'Failed to remove stop', 'danger');
    }
  };

  // FR-08, FR-15, FR-16: Assign / Start / End Trip
  const handleCreateTrip = async (e) => {
    e.preventDefault();
    const payload = {
      busId: parseInt(newTrip.busId, 10),
      driverId: newTrip.driverId ? parseInt(newTrip.driverId, 10) : null,
      routeId: newTrip.routeId ? parseInt(newTrip.routeId, 10) : null
    };
    try {
      await api.post('/trips', payload);
      showMsg('Trip assigned and scheduled!');
      setNewTrip({ busId: '', driverId: '', routeId: '' });
      loadData();
    } catch (err) {
      showMsg(err.response?.data?.message || 'Failed to assign trip', 'danger');
    }
  };

  const handleStartTrip = async (tripId) => {
    try {
      await api.post(`/trips/${tripId}/start`);
      showMsg(`Trip #${tripId} started!`);
      loadData();
    } catch (err) {
      showMsg(err.response?.data?.message || 'Failed to start trip', 'danger');
    }
  };

  const handleEndTrip = async (tripId) => {
    try {
      await api.post(`/trips/${tripId}/end`);
      showMsg(`Trip #${tripId} completed!`);
      loadData();
    } catch (err) {
      showMsg(err.response?.data?.message || 'Failed to end trip', 'danger');
    }
  };

  const filteredTrips = trips.filter((t) => {
    if (tripFilter === 'ALL') return true;
    return t.status === tripFilter;
  });

  const navTabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'buses', label: 'Buses', icon: Bus, count: buses.length },
    { id: 'drivers', label: 'Drivers', icon: Users, count: drivers.length },
    { id: 'routes', label: 'Routes & Stops', icon: Navigation, count: routes.length },
    { id: 'trips', label: 'Trips & History', icon: CalendarClock, count: trips.length },
    { id: 'map', label: 'Live Fleet Map', icon: Map }
  ];

  const cardStyle = {
    background: 'rgba(12, 18, 34, 0.95)',
    borderRadius: 'var(--radius-xl)',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    boxShadow: '0 20px 40px -12px rgba(0, 0, 0, 0.7)'
  };

  // Compute map center from live bus locations or first route stop
  const firstLive = Object.values(liveBusLocations)[0];
  const firstStop = routes[0]?.stops?.[0];
  const fleetMapCenter = firstLive
    ? [firstLive.latitude, firstLive.longitude]
    : firstStop
    ? [firstStop.latitude, firstStop.longitude]
    : [12.9770, 77.6090];

  return (
    <div style={{ background: '#070B14', minHeight: 'calc(100vh - 72px)', color: '#F8FAFC', padding: '32px 24px 72px' }}>
      <div style={{ maxWidth: 1400, margin: '0 auto' }}>

        {/* Top Banner */}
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
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className="badge-status badge-cyan">Admin Panel</span>
              <span className="badge-status badge-success">System Online</span>
            </div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#FFFFFF', marginTop: 8 }}>
              SmartTransit Management Dashboard
            </h1>
            <p style={{ color: '#94A3B8', fontSize: '0.938rem', marginTop: 4 }}>
              Manage buses, drivers, routes, stops, and monitor live trips from one place.
            </p>
          </div>

          <button
            onClick={loadData}
            className="btn-secondary"
            style={{ padding: '10px 18px', fontSize: '0.875rem' }}
          >
            <RefreshCw size={16} />
            <span>{loading ? 'Refreshing...' : 'Refresh Data'}</span>
          </button>
        </div>

        {/* Notification Toast */}
        {actionMessage.text && (
          <div style={{
            padding: '12px 18px',
            borderRadius: 'var(--radius-md)',
            marginBottom: 20,
            fontSize: '0.875rem',
            fontWeight: 600,
            background: actionMessage.type === 'danger' ? 'rgba(239, 68, 68, 0.14)' : 'rgba(16, 185, 129, 0.14)',
            color: actionMessage.type === 'danger' ? '#FCA5A5' : '#34D399',
            border: `1px solid ${actionMessage.type === 'danger' ? 'rgba(239,68,68,0.3)' : 'rgba(16,185,129,0.3)'}`,
            display: 'flex',
            alignItems: 'center',
            gap: 10
          }}>
            {actionMessage.type === 'danger' ? <AlertCircle size={18} /> : <CheckCircle size={18} />}
            <span>{actionMessage.text}</span>
          </div>
        )}

        {/* Navigation Tabs */}
        <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 8, marginBottom: 24 }}>
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeNav === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveNav(tab.id)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '10px 18px',
                  borderRadius: 'var(--radius-md)',
                  border: isActive ? '1px solid #3B82F6' : '1px solid rgba(255, 255, 255, 0.08)',
                  background: isActive ? 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)' : 'rgba(12, 18, 34, 0.9)',
                  color: '#FFFFFF',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.2s ease',
                  boxShadow: isActive ? '0 4px 14px rgba(37, 99, 235, 0.35)' : 'none'
                }}
              >
                <Icon size={16} />
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span style={{
                    background: isActive ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.08)',
                    color: '#FFFFFF',
                    padding: '2px 7px',
                    borderRadius: 6,
                    fontSize: '0.75rem',
                    fontWeight: 700
                  }}>
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* TAB 1: Overview */}
        {activeNav === 'overview' && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20, marginBottom: 28 }}>
              <div style={{ ...cardStyle, padding: '22px 24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase' }}>Total Buses</span>
                  <Bus size={20} color="#3B82F6" />
                </div>
                <div style={{ fontSize: '1.9rem', fontWeight: 800, color: '#FFFFFF', marginTop: 8, fontFamily: 'var(--font-mono)' }}>
                  {stats?.totalBuses ?? buses.length}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#10B981', fontWeight: 600, marginTop: 4 }}>
                  Active / Assigned: {stats?.activeBuses ?? buses.length}
                </div>
              </div>

              <div style={{ ...cardStyle, padding: '22px 24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase' }}>Drivers</span>
                  <Users size={20} color="#06B6D4" />
                </div>
                <div style={{ fontSize: '1.9rem', fontWeight: 800, color: '#FFFFFF', marginTop: 8, fontFamily: 'var(--font-mono)' }}>
                  {stats?.totalDrivers ?? drivers.length}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#94A3B8', marginTop: 4 }}>
                  Verified driver accounts
                </div>
              </div>

              <div style={{ ...cardStyle, padding: '22px 24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase' }}>Bus Routes</span>
                  <Navigation size={20} color="#F59E0B" />
                </div>
                <div style={{ fontSize: '1.9rem', fontWeight: 800, color: '#FFFFFF', marginTop: 8, fontFamily: 'var(--font-mono)' }}>
                  {stats?.totalRoutes ?? routes.length}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#94A3B8', marginTop: 4 }}>
                  Total stops: {stats?.totalStops ?? routes.reduce((acc, r) => acc + (r.stops?.length || 0), 0)}
                </div>
              </div>

              <div style={{ ...cardStyle, padding: '22px 24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase' }}>Active Trips</span>
                  <Activity size={20} color="#10B981" />
                </div>
                <div style={{ fontSize: '1.9rem', fontWeight: 800, color: '#FFFFFF', marginTop: 8, fontFamily: 'var(--font-mono)' }}>
                  {stats?.activeTrips ?? trips.filter((t) => t.status === 'ACTIVE').length}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#38BDF8', fontWeight: 600, marginTop: 4 }}>
                  Total logged: {trips.length}
                </div>
              </div>
            </div>

            {/* Recent Trips Table */}
            <div style={{ ...cardStyle, padding: 24 }}>
              <h2 style={{ fontSize: '1.125rem', fontWeight: 800, color: '#FFFFFF', marginBottom: 16 }}>
                Ongoing &amp; Recent Trips
              </h2>
              <div style={{ overflowX: 'auto' }}>
                <table className="st-table">
                  <thead>
                    <tr>
                      <th>Trip ID</th>
                      <th>Bus</th>
                      <th>Route</th>
                      <th>Driver</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {trips.slice(0, 8).map((t) => (
                      <tr key={t.id}>
                        <td style={{ fontWeight: 700, fontFamily: 'var(--font-mono)' }}>#{t.id}</td>
                        <td><strong>{t.busNumber || '—'}</strong></td>
                        <td>{t.routeNumber || t.routeName || '—'}</td>
                        <td>{t.driverName || '—'}</td>
                        <td>
                          <span className={`badge-status ${t.status === 'ACTIVE' ? 'badge-success' : t.status === 'COMPLETED' ? 'badge-cyan' : 'badge-warning'}`}>
                            {t.status || 'PLANNED'}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {trips.length === 0 && (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', color: '#94A3B8' }}>
                          No trips scheduled yet. Go to "Trips &amp; History" to assign a trip.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Buses */}
        {activeNav === 'buses' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 24, alignItems: 'start' }}>
            <div style={{ ...cardStyle, padding: 24 }}>
              <h2 style={{ fontSize: '1.125rem', fontWeight: 800, color: '#FFFFFF', marginBottom: 16 }}>
                All Buses ({buses.length})
              </h2>
              <div style={{ overflowX: 'auto' }}>
                <table className="st-table">
                  <thead>
                    <tr>
                      <th>Bus Number</th>
                      <th>Seats</th>
                      <th>Assign Driver</th>
                      <th>Assign Route</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {buses.map((b) => (
                      <tr key={b.id}>
                        <td>
                          <div style={{ fontWeight: 700, color: '#38BDF8' }}>{b.busNumber}</div>
                          <div style={{ fontSize: '0.75rem', color: '#94A3B8' }}>{b.model || 'City Bus'}</div>
                        </td>
                        <td>{b.capacity}</td>
                        <td>
                          <select
                            className="st-input"
                            style={{ padding: '6px 10px', fontSize: '0.8rem', minWidth: 130 }}
                            value={b.driverId || ''}
                            onChange={(e) => handleAssignDriverToBus(b.id, e.target.value)}
                          >
                            <option value="">Select Driver</option>
                            {drivers.map((d) => (
                              <option key={d.id} value={d.id}>{d.name}</option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <select
                            className="st-input"
                            style={{ padding: '6px 10px', fontSize: '0.8rem', minWidth: 140 }}
                            value={b.routeId || ''}
                            onChange={(e) => handleAssignRouteToBus(b.id, e.target.value)}
                          >
                            <option value="">Select Route</option>
                            {routes.map((r) => (
                              <option key={r.id} value={r.id}>{r.routeNumber || r.name}</option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <button
                            onClick={() => handleDeleteBus(b.id)}
                            className="btn-secondary"
                            style={{ padding: '6px 10px', color: '#FCA5A5', borderColor: 'rgba(239,68,68,0.25)' }}
                            title="Remove Bus"
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {buses.length === 0 && (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', color: '#94A3B8' }}>
                          No buses added yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div style={{ ...cardStyle, padding: 24, maxWidth: 440 }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#FFFFFF', marginBottom: 16 }}>
                Add New Bus
              </h3>
              <form onSubmit={handleAddBus} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <label className="st-label">Bus Number</label>
                  <input
                    type="text"
                    required
                    className="st-input"
                    placeholder="e.g. PB-10-AZ-1001"
                    value={newBus.busNumber}
                    onChange={(e) => setNewBus({ ...newBus, busNumber: e.target.value })}
                  />
                </div>
                <div>
                  <label className="st-label">Bus Type / Model</label>
                  <input
                    type="text"
                    className="st-input"
                    placeholder="e.g. Standard City Bus"
                    value={newBus.model}
                    onChange={(e) => setNewBus({ ...newBus, model: e.target.value })}
                  />
                </div>
                <div>
                  <label className="st-label">Seat Capacity</label>
                  <input
                    type="number"
                    min="10"
                    max="120"
                    className="st-input"
                    value={newBus.capacity}
                    onChange={(e) => setNewBus({ ...newBus, capacity: e.target.value })}
                  />
                </div>
                <div>
                  <label className="st-label">Assign Driver (Optional)</label>
                  <select
                    className="st-input"
                    value={newBus.driverId}
                    onChange={(e) => setNewBus({ ...newBus, driverId: e.target.value })}
                  >
                    <option value="">None</option>
                    {drivers.map((d) => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="st-label">Assign Route (Optional)</label>
                  <select
                    className="st-input"
                    value={newBus.routeId}
                    onChange={(e) => setNewBus({ ...newBus, routeId: e.target.value })}
                  >
                    <option value="">None</option>
                    {routes.map((r) => (
                      <option key={r.id} value={r.id}>{r.routeNumber || r.name}</option>
                    ))}
                  </select>
                </div>
                <button type="submit" className="btn-primary" style={{ marginTop: 6 }}>
                  <Plus size={16} />
                  <span>Add Bus</span>
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 3: Drivers */}
        {activeNav === 'drivers' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 24, alignItems: 'start' }}>
            <div style={{ ...cardStyle, padding: 24 }}>
              <h2 style={{ fontSize: '1.125rem', fontWeight: 800, color: '#FFFFFF', marginBottom: 16 }}>
                Registered Drivers ({drivers.length})
              </h2>
              <div style={{ overflowX: 'auto' }}>
                <table className="st-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {drivers.map((d) => (
                      <tr key={d.id}>
                        <td style={{ fontWeight: 700, color: '#FFFFFF' }}>{d.name}</td>
                        <td>{d.email}</td>
                        <td>{d.phone || '—'}</td>
                        <td>
                          <button
                            onClick={() => handleDeleteDriver(d.id)}
                            className="btn-secondary"
                            style={{ padding: '6px 10px', color: '#FCA5A5', borderColor: 'rgba(239,68,68,0.25)' }}
                            title="Delete Driver"
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {drivers.length === 0 && (
                      <tr>
                        <td colSpan={4} style={{ textAlign: 'center', color: '#94A3B8' }}>
                          No drivers registered yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div style={{ ...cardStyle, padding: 24, maxWidth: 440 }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#FFFFFF', marginBottom: 16 }}>
                Register New Driver
              </h3>
              <form onSubmit={handleAddDriver} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <label className="st-label">Full Name</label>
                  <input
                    type="text"
                    required
                    className="st-input"
                    placeholder="Driver Full Name"
                    value={newDriver.name}
                    onChange={(e) => setNewDriver({ ...newDriver, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="st-label">Email Address</label>
                  <input
                    type="email"
                    required
                    className="st-input"
                    placeholder="driver@smarttransit.com"
                    value={newDriver.email}
                    onChange={(e) => setNewDriver({ ...newDriver, email: e.target.value })}
                  />
                </div>
                <div>
                  <label className="st-label">Password</label>
                  <input
                    type="password"
                    required
                    className="st-input"
                    placeholder="••••••••"
                    value={newDriver.password}
                    onChange={(e) => setNewDriver({ ...newDriver, password: e.target.value })}
                  />
                </div>
                <div>
                  <label className="st-label">Phone Number</label>
                  <input
                    type="tel"
                    className="st-input"
                    placeholder="+91 98765 43210"
                    value={newDriver.phone}
                    onChange={(e) => setNewDriver({ ...newDriver, phone: e.target.value })}
                  />
                </div>
                <button type="submit" className="btn-primary" style={{ marginTop: 6 }}>
                  <Plus size={16} />
                  <span>Add Driver</span>
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 4: Routes & Stops */}
        {activeNav === 'routes' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 24, alignItems: 'start' }}>
              <div style={{ ...cardStyle, padding: 24 }}>
                <h2 style={{ fontSize: '1.125rem', fontWeight: 800, color: '#FFFFFF', marginBottom: 16 }}>
                  Bus Routes ({routes.length})
                </h2>
                <div style={{ overflowX: 'auto' }}>
                  <table className="st-table">
                    <thead>
                      <tr>
                        <th>Route Name</th>
                        <th>From → To</th>
                        <th>Stops</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {routes.map((r) => {
                        const isSelected = selectedRouteForStops?.id === r.id;
                        return (
                          <tr
                            key={r.id}
                            onClick={() => setSelectedRouteForStops(r)}
                            style={{
                              cursor: 'pointer',
                              background: isSelected ? 'rgba(59, 130, 246, 0.12)' : 'transparent'
                            }}
                          >
                            <td style={{ fontWeight: 700, color: '#38BDF8' }}>{r.routeNumber || r.name}</td>
                            <td>{r.source} → {r.destination}</td>
                            <td>{r.stops?.length || 0} stops</td>
                            <td>
                              <button
                                onClick={(e) => { e.stopPropagation(); handleDeleteRoute(r.id); }}
                                className="btn-secondary"
                                style={{ padding: '6px 10px', color: '#FCA5A5', borderColor: 'rgba(239,68,68,0.25)' }}
                                title="Delete Route"
                              >
                                <Trash2 size={15} />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                      {routes.length === 0 && (
                        <tr>
                          <td colSpan={4} style={{ textAlign: 'center', color: '#94A3B8' }}>
                            No routes created yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div style={{ ...cardStyle, padding: 24, maxWidth: 440 }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#FFFFFF', marginBottom: 16 }}>
                  Create New Route
                </h3>
                <form onSubmit={handleAddRoute} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div>
                    <label className="st-label">Route Number / Name</label>
                    <input
                      type="text"
                      required
                      className="st-input"
                      placeholder="e.g. R-500"
                      value={newRoute.routeNumber}
                      onChange={(e) => setNewRoute({ ...newRoute, routeNumber: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="st-label">Start Location</label>
                    <input
                      type="text"
                      required
                      className="st-input"
                      placeholder="e.g. Central Station"
                      value={newRoute.source}
                      onChange={(e) => setNewRoute({ ...newRoute, source: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="st-label">Destination</label>
                    <input
                      type="text"
                      required
                      className="st-input"
                      placeholder="e.g. Tech Park"
                      value={newRoute.destination}
                      onChange={(e) => setNewRoute({ ...newRoute, destination: e.target.value })}
                    />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <div>
                      <label className="st-label">Distance (km)</label>
                      <input
                        type="number"
                        step="0.1"
                        className="st-input"
                        placeholder="22"
                        value={newRoute.totalDistanceKm}
                        onChange={(e) => setNewRoute({ ...newRoute, totalDistanceKm: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="st-label">Est. Time (min)</label>
                      <input
                        type="number"
                        className="st-input"
                        placeholder="45"
                        value={newRoute.estimatedDurationMinutes}
                        onChange={(e) => setNewRoute({ ...newRoute, estimatedDurationMinutes: e.target.value })}
                      />
                    </div>
                  </div>
                  <button type="submit" className="btn-primary" style={{ marginTop: 6 }}>
                    <Plus size={16} />
                    <span>Create Route</span>
                  </button>
                </form>
              </div>
            </div>

            {/* Stop Management for Selected Route */}
            {selectedRouteForStops && (
              <div style={{ ...cardStyle, padding: 24 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, flexWrap: 'wrap', gap: 12 }}>
                  <div>
                    <span className="badge-status badge-cyan">Stop Management</span>
                    <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#FFFFFF', marginTop: 6 }}>
                      Stops on {selectedRouteForStops.routeNumber || selectedRouteForStops.name}
                    </h3>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24, alignItems: 'start' }}>
                  <div style={{ overflowX: 'auto' }}>
                    <table className="st-table">
                      <thead>
                        <tr>
                          <th>Order</th>
                          <th>Stop Name</th>
                          <th>Coordinates</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(selectedRouteForStops.stops || [])
                          .slice()
                          .sort((a, b) => (a.sequenceOrder ?? a.stopOrder ?? 0) - (b.sequenceOrder ?? b.stopOrder ?? 0))
                          .map((s) => (
                            <tr key={s.id}>
                              <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#38BDF8' }}>
                                #{s.sequenceOrder ?? s.stopOrder}
                              </td>
                              <td style={{ fontWeight: 700, color: '#FFFFFF' }}>{s.name}</td>
                              <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: '#94A3B8' }}>
                                {Number(s.latitude).toFixed(4)}, {Number(s.longitude).toFixed(4)}
                              </td>
                              <td>
                                <button
                                  onClick={() => handleDeleteStop(s.id)}
                                  className="btn-secondary"
                                  style={{ padding: '5px 9px', color: '#FCA5A5', borderColor: 'rgba(239,68,68,0.25)' }}
                                >
                                  <Trash2 size={14} />
                                </button>
                              </td>
                            </tr>
                          ))}
                        {(!selectedRouteForStops.stops || selectedRouteForStops.stops.length === 0) && (
                          <tr>
                            <td colSpan={4} style={{ textAlign: 'center', color: '#94A3B8' }}>
                              No stops added to this route yet.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  <form onSubmit={handleAddStop} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#FFFFFF' }}>Add Stop to Route</h4>
                    <div>
                      <label className="st-label">Stop Name</label>
                      <input
                        type="text"
                        required
                        className="st-input"
                        placeholder="e.g. City Mall Stop"
                        value={newStop.name}
                        onChange={(e) => setNewStop({ ...newStop, name: e.target.value })}
                      />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 90px', gap: 10 }}>
                      <div>
                        <label className="st-label">Latitude</label>
                        <input
                          type="number"
                          step="any"
                          required
                          className="st-input"
                          placeholder="12.976"
                          value={newStop.latitude}
                          onChange={(e) => setNewStop({ ...newStop, latitude: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="st-label">Longitude</label>
                        <input
                          type="number"
                          step="any"
                          required
                          className="st-input"
                          placeholder="77.620"
                          value={newStop.longitude}
                          onChange={(e) => setNewStop({ ...newStop, longitude: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="st-label">Order</label>
                        <input
                          type="number"
                          min="1"
                          required
                          className="st-input"
                          value={newStop.sequenceOrder}
                          onChange={(e) => setNewStop({ ...newStop, sequenceOrder: e.target.value })}
                        />
                      </div>
                    </div>
                    <button type="submit" className="btn-primary">
                      <MapPin size={16} />
                      <span>Add Stop</span>
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 5: Trips & History */}
        {activeNav === 'trips' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 24, alignItems: 'start' }}>
            <div style={{ ...cardStyle, padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
                <h2 style={{ fontSize: '1.125rem', fontWeight: 800, color: '#FFFFFF' }}>
                  Trips &amp; History ({filteredTrips.length})
                </h2>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {['ALL', 'ACTIVE', 'PLANNED', 'COMPLETED'].map((f) => (
                    <button
                      key={f}
                      onClick={() => setTripFilter(f)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: 8,
                        border: tripFilter === f ? '1px solid #3B82F6' : '1px solid rgba(255,255,255,0.1)',
                        background: tripFilter === f ? 'rgba(59,130,246,0.2)' : 'transparent',
                        color: '#FFFFFF',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table className="st-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Bus</th>
                      <th>Driver</th>
                      <th>Route</th>
                      <th>Status</th>
                      <th>Start / End</th>
                      <th>Control</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTrips.map((t) => (
                      <tr key={t.id}>
                        <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>#{t.id}</td>
                        <td>{t.busNumber || '—'}</td>
                        <td>{t.driverName || '—'}</td>
                        <td>{t.routeNumber || t.routeName || '—'}</td>
                        <td>
                          <span className={`badge-status ${t.status === 'ACTIVE' ? 'badge-success' : t.status === 'COMPLETED' ? 'badge-cyan' : 'badge-warning'}`}>
                            {t.status}
                          </span>
                        </td>
                        <td style={{ fontSize: '0.78rem', color: '#94A3B8' }}>
                          {t.startTime ? new Date(t.startTime).toLocaleTimeString() : '—'}
                          {t.endTime ? ` → ${new Date(t.endTime).toLocaleTimeString()}` : ''}
                        </td>
                        <td>
                          {t.status === 'PLANNED' && (
                            <button
                              onClick={() => handleStartTrip(t.id)}
                              className="btn-secondary"
                              style={{ padding: '5px 10px', fontSize: '0.75rem', color: '#34D399', borderColor: 'rgba(16,185,129,0.3)' }}
                              title="Start Trip"
                            >
                              <Play size={13} /> Start
                            </button>
                          )}
                          {t.status === 'ACTIVE' && (
                            <button
                              onClick={() => handleEndTrip(t.id)}
                              className="btn-secondary"
                              style={{ padding: '5px 10px', fontSize: '0.75rem', color: '#FCA5A5', borderColor: 'rgba(239,68,68,0.3)' }}
                              title="End Trip"
                            >
                              <Square size={13} /> End
                            </button>
                          )}
                          {t.status === 'COMPLETED' && <span style={{ color: '#64748B', fontSize: '0.75rem' }}>Done</span>}
                        </td>
                      </tr>
                    ))}
                    {filteredTrips.length === 0 && (
                      <tr>
                        <td colSpan={7} style={{ textAlign: 'center', color: '#94A3B8' }}>
                          No trips found for this filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div style={{ ...cardStyle, padding: 24, maxWidth: 440 }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#FFFFFF', marginBottom: 16 }}>
                Assign New Trip
              </h3>
              <form onSubmit={handleCreateTrip} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <label className="st-label">Select Bus</label>
                  <select
                    required
                    className="st-input"
                    value={newTrip.busId}
                    onChange={(e) => setNewTrip({ ...newTrip, busId: e.target.value })}
                  >
                    <option value="">Choose a bus</option>
                    {buses.map((b) => (
                      <option key={b.id} value={b.id}>{b.busNumber}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="st-label">Select Driver</label>
                  <select
                    className="st-input"
                    value={newTrip.driverId}
                    onChange={(e) => setNewTrip({ ...newTrip, driverId: e.target.value })}
                  >
                    <option value="">Use bus default or choose driver</option>
                    {drivers.map((d) => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="st-label">Select Route</label>
                  <select
                    className="st-input"
                    value={newTrip.routeId}
                    onChange={(e) => setNewTrip({ ...newTrip, routeId: e.target.value })}
                  >
                    <option value="">Use bus default or choose route</option>
                    {routes.map((r) => (
                      <option key={r.id} value={r.id}>{r.routeNumber || r.name}</option>
                    ))}
                  </select>
                </div>
                <button type="submit" className="btn-primary" style={{ marginTop: 6 }}>
                  <Plus size={16} />
                  <span>Schedule Trip</span>
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 6: Live Fleet Map */}
        {activeNav === 'map' && (
          <div style={{ ...cardStyle, padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
              <h2 style={{ fontSize: '1.125rem', fontWeight: 800, color: '#FFFFFF' }}>
                Live Bus Fleet Map
              </h2>
              <span style={{ fontSize: '0.813rem', color: '#38BDF8' }}>
                Live Tracked Buses: {Object.keys(liveBusLocations).length}
              </span>
            </div>
            <div style={{ height: 500, width: '100%', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
              <MapContainer
                center={fleetMapCenter}
                zoom={12}
                scrollWheelZoom={true}
                style={{ height: '100%', width: '100%' }}
              >
                <MapRecenter center={fleetMapCenter} />
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {routes.map((r) => {
                  const pts = (r.stops || [])
                    .slice()
                    .sort((a, b) => (a.sequenceOrder ?? 0) - (b.sequenceOrder ?? 0))
                    .map((s) => [s.latitude, s.longitude]);
                  return pts.length > 1 ? (
                    <Polyline key={r.id} positions={pts} color="#3B82F6" weight={4} opacity={0.7} />
                  ) : null;
                })}

                {buses.map((b) => {
                  const loc = liveBusLocations[b.id];
                  const fallbackStop = routes.find((r) => r.id === b.routeId)?.stops?.[0];
                  const pos = loc
                    ? [loc.latitude, loc.longitude]
                    : fallbackStop
                    ? [fallbackStop.latitude, fallbackStop.longitude]
                    : null;
                  if (!pos) return null;

                  return (
                    <Marker key={b.id} position={pos} icon={monitoringBusIcon}>
                      <Popup>
                        <strong>{b.busNumber}</strong><br />
                        Route: {b.routeNumber || 'Unassigned'}<br />
                        Driver: {b.driverName || 'Unassigned'}<br />
                        Speed: {loc?.speed != null ? `${Math.round(loc.speed)} km/h` : 'Standby'}
                      </Popup>
                    </Marker>
                  );
                })}
              </MapContainer>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default AdminDashboard;
