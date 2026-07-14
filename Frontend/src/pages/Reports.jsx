import React, { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import api from '../services/api'

export default function Reports() {
  const [fuelEff, setFuelEff] = useState([])
  const [opCost, setOpCost] = useState([])
  const [roi, setRoi] = useState([])
  const [tab, setTab] = useState('fuel')

  const load = async () => {
    const [fe, oc, ri] = await Promise.all([
      api.get('/reports/fuel-efficiency'),
      api.get('/reports/operational-cost'),
      api.get('/reports/roi')
    ])
    setFuelEff(fe.data)
    setOpCost(oc.data)
    setRoi(ri.data)
  }

  useEffect(() => { load() }, [])

  const exportCsv = (report) => {
    window.open(`/api/reports/export/csv?report=${report}`, '_blank')
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Reports & Analytics</div>
      </div>

      <div className="tabs">
        <button className={`tab-btn ${tab === 'fuel' ? 'active' : ''}`} onClick={() => setTab('fuel')}>Fuel Efficiency</button>
        <button className={`tab-btn ${tab === 'cost' ? 'active' : ''}`} onClick={() => setTab('cost')}>Operational Cost</button>
        <button className={`tab-btn ${tab === 'roi' ? 'active' : ''}`} onClick={() => setTab('roi')}>Vehicle ROI</button>
      </div>

      {tab === 'fuel' && (
        <div className="card">
          <div className="page-header">
            <h3 style={{ margin: 0 }}>Fuel Efficiency (Distance / Fuel)</h3>
            <button className="btn btn-ghost btn-sm" onClick={() => exportCsv('fuel-efficiency')}>Export CSV</button>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={fuelEff}>
              <CartesianGrid strokeDasharray="3 3" stroke="#26304a" />
              <XAxis dataKey="registrationNumber" stroke="#93a0bd" />
              <YAxis stroke="#93a0bd" />
              <Tooltip contentStyle={{ background: '#161d2e', border: '1px solid #26304a' }} />
              <Legend />
              <Bar dataKey="fuelEfficiency" fill="#4f7cff" name="km/liter" />
            </BarChart>
          </ResponsiveContainer>
          <table style={{ marginTop: 16 }}>
            <thead><tr><th>Vehicle</th><th>Total Distance</th><th>Total Fuel</th><th>Efficiency (km/L)</th></tr></thead>
            <tbody>
              {fuelEff.map((r) => (
                <tr key={r.vehicleId}><td>{r.registrationNumber}</td><td>{r.totalDistance}</td><td>{r.totalFuel}</td><td>{r.fuelEfficiency}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'cost' && (
        <div className="card">
          <div className="page-header">
            <h3 style={{ margin: 0 }}>Operational Cost (Fuel + Maintenance + Other)</h3>
            <button className="btn btn-ghost btn-sm" onClick={() => exportCsv('operational-cost')}>Export CSV</button>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={opCost}>
              <CartesianGrid strokeDasharray="3 3" stroke="#26304a" />
              <XAxis dataKey="registrationNumber" stroke="#93a0bd" />
              <YAxis stroke="#93a0bd" />
              <Tooltip contentStyle={{ background: '#161d2e', border: '1px solid #26304a' }} />
              <Legend />
              <Bar dataKey="fuelCost" stackId="a" fill="#4f7cff" name="Fuel Cost" />
              <Bar dataKey="maintenanceCost" stackId="a" fill="#f59e0b" name="Maintenance Cost" />
              <Bar dataKey="otherExpenses" stackId="a" fill="#22d3ee" name="Other Expenses" />
            </BarChart>
          </ResponsiveContainer>
          <table style={{ marginTop: 16 }}>
            <thead><tr><th>Vehicle</th><th>Fuel Cost</th><th>Maintenance Cost</th><th>Other</th><th>Total</th></tr></thead>
            <tbody>
              {opCost.map((r) => (
                <tr key={r.vehicleId}>
                  <td>{r.registrationNumber}</td><td>{r.fuelCost}</td><td>{r.maintenanceCost}</td><td>{r.otherExpenses}</td><td>{r.totalOperationalCost}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'roi' && (
        <div className="card">
          <div className="page-header">
            <h3 style={{ margin: 0 }}>Vehicle ROI = (Revenue − (Maintenance + Fuel)) / Acquisition Cost</h3>
            <button className="btn btn-ghost btn-sm" onClick={() => exportCsv('roi')}>Export CSV</button>
          </div>
          <p style={{ color: 'var(--text-dim)', fontSize: 13 }}>
            Revenue per vehicle is not yet tracked in this BRD's entity list, so it defaults to 0 until a revenue/billing
            module is added — ROI here reflects the cost side of the formula.
          </p>
          <table>
            <thead><tr><th>Vehicle</th><th>Revenue</th><th>Fuel Cost</th><th>Maintenance Cost</th><th>Acquisition Cost</th><th>ROI</th></tr></thead>
            <tbody>
              {roi.map((r) => (
                <tr key={r.vehicleId}>
                  <td>{r.registrationNumber}</td><td>{r.revenue}</td><td>{r.fuelCost}</td><td>{r.maintenanceCost}</td><td>{r.acquisitionCost}</td><td>{r.roi}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
