import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const links = [
  { to: '/', label: 'Dashboard', icon: '📊', roles: null },
  { to: '/vehicles', label: 'Vehicles', icon: '🚚', roles: ['FLEET_MANAGER'] },
  { to: '/drivers', label: 'Drivers', icon: '🧑‍✈️', roles: ['SAFETY_OFFICER', 'FLEET_MANAGER'] },
  { to: '/trips', label: 'Trips', icon: '🗺️', roles: ['DRIVER', 'FLEET_MANAGER'] },
  { to: '/maintenance', label: 'Maintenance', icon: '🔧', roles: ['FLEET_MANAGER'] },
  { to: '/fuel-expenses', label: 'Fuel & Expenses', icon: '⛽', roles: ['FINANCIAL_ANALYST', 'FLEET_MANAGER'] },
  { to: '/reports', label: 'Reports', icon: '📈', roles: ['FINANCIAL_ANALYST', 'FLEET_MANAGER'] }
]

export default function Layout({ children }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const visibleLinks = links.filter((l) => !l.roles || l.roles.includes(user?.role))

  const handleLogout = () => {
    logout()
    // Hard redirect (not just navigate) guarantees any stale in-memory state
    // (React Query caches, axios defaults, etc.) is fully reset on next load.
    window.location.href = '/login'
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">TO</span>
          <span className="brand-name">TransitOps</span>
        </div>
        <nav>
          {visibleLinks.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === '/'} className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
              <span className="nav-icon">{l.icon}</span>
              {l.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="main-area">
        <header className="topbar">
          <div className="topbar-title">Smart Transport Operations Platform</div>
          <div className="topbar-user">
            <div className="user-chip">
              <span className="user-name">{user?.name}</span>
              <span className="user-role">{user?.role?.replaceAll('_', ' ')}</span>
            </div>
            <button type="button" className="btn btn-ghost" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </header>
        <main className="content">{children}</main>
      </div>
    </div>
  )
}
