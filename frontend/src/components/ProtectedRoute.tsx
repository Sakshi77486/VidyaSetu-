
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

type AllowedRole = 'parent' | 'tutor' | 'admin';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRole?: AllowedRole;
}

export function ProtectedRoute({
  children,
  allowedRole,
}: ProtectedRouteProps) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="mt-3 text-sm text-slate-600">
            Checking your session...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  }

  if (allowedRole && user?.role !== allowedRole) {
    if (user?.role === 'parent') {
      return <Navigate to="/parent-dashboard" replace />;
    }

    if (user?.role === 'tutor') {
      return <Navigate to="/tutor-dashboard" replace />;
    }

    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
