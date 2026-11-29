import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/Authcontext';

export default function ProtectedRoute({ children, adminRequired = false }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (adminRequired && user.role !== 'Admin') return <Navigate to="/dashboard" replace />;
  return children;
}