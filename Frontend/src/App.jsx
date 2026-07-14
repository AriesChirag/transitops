import React from 'react'
import { Routes, Route } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import RoleRoute from './components/RoleRoute.jsx'
import Layout from './components/Layout.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import ForgotPassword from './pages/ForgotPassword.jsx'
import ResetPassword from './pages/ResetPassword.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Vehicles from './pages/Vehicles.jsx'
import Drivers from './pages/Drivers.jsx'
import Trips from './pages/Trips.jsx'
import Maintenance from './pages/Maintenance.jsx'
import FuelExpenses from './pages/FuelExpenses.jsx'
import Reports from './pages/Reports.jsx'

// Wrap for routes any authenticated user can see (no role restriction)
function Protected({ children }) {
  return (
    <ProtectedRoute>
      <Layout>{children}</Layout>
    </ProtectedRoute>
  )
}

// Wrap for routes restricted to specific roles
function RoleProtected({ roles, children }) {
  return (
    <ProtectedRoute>
      <RoleRoute roles={roles}>
        <Layout>{children}</Layout>
      </RoleRoute>
    </ProtectedRoute>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Dashboard: visible to everyone who is logged in */}
      <Route path="/" element={<Protected><Dashboard /></Protected>} />

      {/* Fleet Manager owns the vehicle registry */}
      <Route
        path="/vehicles"
        element={
          <RoleProtected roles={['FLEET_MANAGER']}>
            <Vehicles />
          </RoleProtected>
        }
      />

      {/* Safety Officer + Fleet Manager manage driver compliance */}
      <Route
        path="/drivers"
        element={
          <RoleProtected roles={['SAFETY_OFFICER', 'FLEET_MANAGER']}>
            <Drivers />
          </RoleProtected>
        }
      />

      {/* Driver + Fleet Manager create/dispatch trips */}
      <Route
        path="/trips"
        element={
          <RoleProtected roles={['DRIVER', 'FLEET_MANAGER']}>
            <Trips />
          </RoleProtected>
        }
      />

      {/* Fleet Manager owns maintenance workflow */}
      <Route
        path="/maintenance"
        element={
          <RoleProtected roles={['FLEET_MANAGER']}>
            <Maintenance />
          </RoleProtected>
        }
      />

      {/* Financial Analyst + Fleet Manager track fuel & expenses */}
      <Route
        path="/fuel-expenses"
        element={
          <RoleProtected roles={['FINANCIAL_ANALYST', 'FLEET_MANAGER']}>
            <FuelExpenses />
          </RoleProtected>
        }
      />

      {/* Financial Analyst + Fleet Manager view reports */}
      <Route
        path="/reports"
        element={
          <RoleProtected roles={['FINANCIAL_ANALYST', 'FLEET_MANAGER']}>
            <Reports />
          </RoleProtected>
        }
      />
    </Routes>
  )
}
