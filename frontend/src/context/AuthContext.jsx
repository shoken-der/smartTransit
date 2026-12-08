import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

const DEMO_USERS = {
  'admin@smarttransit.com': {
    id: 1,
    name: 'System Administrator',
    email: 'admin@smarttransit.com',
    role: 'ADMIN',
    phone: '+91 98765 00001'
  },
  'driver1@smarttransit.com': {
    id: 2,
    name: 'Harpreet Singh (Driver)',
    email: 'driver1@smarttransit.com',
    role: 'DRIVER',
    phone: '+91 98765 00002'
  },
  'passenger@smarttransit.com': {
    id: 3,
    name: 'Rohan Sharma',
    email: 'passenger@smarttransit.com',
    role: 'PASSENGER',
    phone: '+91 98765 00003'
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('user');
      if (!saved || saved === 'undefined' || saved === 'null') {
        localStorage.removeItem('user');
        return null;
      }
      return JSON.parse(saved);
    } catch (err) {
      localStorage.removeItem('user');
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      if (token && token !== 'undefined' && token !== 'null') {
        if (token.startsWith('demo-token-')) {
          // Offline demo session active
          setLoading(false);
          return;
        }
        try {
          const res = await api.get('/auth/me');
          if (res.data && res.data.data) {
            setUser(res.data.data);
            localStorage.setItem('user', JSON.stringify(res.data.data));
          }
        } catch (err) {
          // If server error or offline, keep local user if valid demo user
          const saved = localStorage.getItem('user');
          if (saved) {
            try {
              const parsed = JSON.parse(saved);
              if (parsed && parsed.role) {
                setUser(parsed);
                setLoading(false);
                return;
              }
            } catch {}
          }
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setUser(null);
        }
      } else {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
      setLoading(false);
    };
    checkAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data && res.data.data) {
        const payload = res.data.data;
        const token = payload.token;

        const userData = payload.user || {
          id: payload.id,
          name: payload.name,
          email: payload.email,
          role: payload.role,
          phone: payload.phone
        };

        if (token) {
          localStorage.setItem('token', token);
        }
        if (userData && userData.role) {
          localStorage.setItem('user', JSON.stringify(userData));
          setUser(userData);
        }
        return userData;
      }
    } catch (err) {
      // Offline / proxy unreachable fallback ONLY when server is truly down (not 401 bad credentials)
      const isNetworkOrServerDown = !err.response || err.response.status >= 502;
      const lowerEmail = email.toLowerCase().trim();
      if (isNetworkOrServerDown && DEMO_USERS[lowerEmail]) {
        const demoUser = DEMO_USERS[lowerEmail];
        const mockToken = `demo-token-${demoUser.role.toLowerCase()}-${Date.now()}`;
        localStorage.setItem('token', mockToken);
        localStorage.setItem('user', JSON.stringify(demoUser));
        setUser(demoUser);
        return demoUser;
      }
      throw err;
    }
    throw new Error('Login response invalid');
  };

  const register = async (name, email, password, phone) => {
    const res = await api.post('/auth/register', { name, email, password, phone });
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
