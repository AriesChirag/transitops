import React, { useEffect, useState } from 'react'
import api from '../services/api'

const kpiConfig = [
  { key: 'activeVehicles', label: 'Active Vehicles' },
  { key: 'availableVehicles', label: 'Available Vehicles' },
  { key: 'vehiclesInMaintenance', label: 'Vehicles In Maintenance' },
  { key: 'activeTrips', label: 'Active Trips' },
  { key: 'pendingTrips', label: 'Pending Trips' },
  { key: 'driversOnDuty', label: 'Drivers On Duty' },
  { key: 'fleetUtilization', label: 'Fleet Utilization (%)' }
]

export default function Dashboard() {
  const [kpis, setKpis] = useState(null)
  const [vehicles, setVehicles] = useState([])
  const [trips, setTrips] = useState([])
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      const [kpiRes, vehiclesRes, tripsRes] = await Promise.all([
        api.get('/reports/dashboard'),
        api.get('/vehicles'),
        api.get('/trips')
      ])
      setKpis(kpiRes.data)
      setVehicles(vehiclesRes.data)
      setTrips(tripsRes.data)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  if (loading) return <div className="empty-state">Loading dashboard...</div>

  const recentTrips = [...trips].sort((a, b) => b.id - a.id).slice(0, 6)

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Dashboard</div>
      </div>

      <div className="grid-kpi">
        {kpiConfig.map((k) => (
          <div className="kpi-card" key={k.key}>
            <div className="kpi-label">{k.label}</div>
            <div className="kpi-value">{kpis?.[k.key] ?? 0}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 20 }}>
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Recent Trips</h3>
          <table>
            <thead>
              <tr><th>#</th><th>Route</th><th>Vehicle</th><th>Driver</th><th>Status</th></tr>
            </thead>
            <tbody>
              {recentTrips.map((t) => (
                <tr key={t.id}>
                  <td>{t.id}</td>
                  <td>{t.source} → {t.destination}</td>
                  <td>{t.vehicle?.registrationNumber}</td>
                  <td>{t.driver?.name}</td>
                  <td><span className={`badge badge-${t.status?.toLowerCase()}`}>{t.status}</span></td>
                </tr>
              ))}
              {recentTrips.length === 0 && <tr><td colSpan={5} className="empty-state">No trips yet</td></tr>}
            </tbody>
          </table>
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0 }}>Fleet Snapshot</h3>
          <table>
            <thead><tr><th>Vehicle</th><th>Type</th><th>Status</th></tr></thead>
            <tbody>
              {vehicles.slice(0, 8).map((v) => (
                <tr key={v.id}>
                  <td>{v.registrationNumber}</td>
                  <td>{v.type}</td>
                  <td><span className={`badge badge-${v.status?.toLowerCase()}`}>{v.status}</span></td>
                </tr>
              ))}
              {vehicles.length === 0 && <tr><td colSpan={3} className="empty-state">No vehicles yet</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
