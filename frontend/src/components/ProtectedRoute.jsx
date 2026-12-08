import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{
        background: '#070B14',
        minHeight: 'calc(100vh - 72px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 14
      }}>
        <div style={{
          width: 34,
          height: 34,
          border: '3px solid rgba(255,255,255,0.1)',
          borderTopColor: '#06B6D4',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite'
        }} />
        <span className="badge-status badge-cyan">Checking Session...</span>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === 'ADMIN') return <Navigate to="/admin" replace />;
    if (user.role === 'DRIVER') return <Navigate to="/driver" replace />;
    return <Navigate to="/passenger" replace />;
  }

  return children;
};

export default ProtectedRoute;
