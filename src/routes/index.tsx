import { Routes, Route, Navigate } from 'react-router-dom';
import { Login } from '../pages/login';
import { Dashboard } from '../pages/dashboard';
import { AlbumDetails } from '../pages/album-detail';
import { Register } from '../pages/register';
import { JSX } from 'react';

const PrivateRoute = ({ children }: { children: JSX.Element }) => {
  const token = localStorage.getItem('token');

  if (!token) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        }
      />
      <Route
        path="/album/:id"
        element={
          <PrivateRoute>
            <AlbumDetails />
          </PrivateRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
