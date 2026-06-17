import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import SolarManagement from '@/pages/SolarManagement';
import StorageManagement from '@/pages/StorageManagement';
import ChargingManagement from '@/pages/ChargingManagement';
import BuildingManagement from '@/pages/BuildingManagement';
import CarbonManagement from '@/pages/CarbonManagement';
import RetrofitManagement from '@/pages/RetrofitManagement';
import DemandManagement from '@/pages/DemandManagement';
import SystemManagement from '@/pages/SystemManagement';
import Layout from '@/components/Layout';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuthStore } from '@/store/useAuthStore';
import { useEffect } from 'react';

export default function App() {
  const { checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/solar"
            element={
              <ProtectedRoute permission="solar:view">
                <SolarManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/storage"
            element={
              <ProtectedRoute permission="storage:view">
                <StorageManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/charging"
            element={
              <ProtectedRoute permission="charging:view">
                <ChargingManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/building"
            element={
              <ProtectedRoute permission="building:view">
                <BuildingManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/carbon"
            element={
              <ProtectedRoute permission="carbon:view">
                <CarbonManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/retrofit"
            element={
              <ProtectedRoute permission="retrofit:view">
                <RetrofitManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/demand"
            element={
              <ProtectedRoute permission="demand:view">
                <DemandManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/system"
            element={
              <ProtectedRoute permission="threshold:view">
                <SystemManagement />
              </ProtectedRoute>
            }
          />
        </Route>

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
}
