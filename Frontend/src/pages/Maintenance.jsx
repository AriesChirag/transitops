import React, { useEffect, useState } from 'react'
import api from '../services/api'

const emptyForm = { vehicleId: '', description: '', cost: '', date: '' }

export default function Maintenance() {
  const [logs, setLogs] = useState([])
  const [vehicles, setVehicles] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')

  const load = async () => {
    const [logsRes, vehiclesRes] = await Promise.all([
      api.get('/maintenance'),
      api.get('/vehicles')
    ])
    setLogs(logsRes.data)
    setVehicles(vehiclesRes.data)
  }

  useEffect(() => { load() }, [])

  const openCreate = () => { setForm(emptyForm); setError(''); setShowModal(true) }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await api.post('/maintenance', {
        ...form,
        vehicleId: Number(form.vehicleId),
        cost: form.cost ? Number(form.cost) : null
      })
      setShowModal(false)
      load()
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create maintenance record')
    }
  }

  const closeRecord = async (id) => {
    try {
      await api.post(`/maintenance/${id}/close`)
      load()
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to close maintenance record')
    }
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Maintenance</div>
        <button className="btn btn-primary" onClick={openCreate}>+ New Maintenance Record</button>
      </div>

      <div className="card">
        <table>
          <thead>
            <tr><th>#</th><th>Vehicle</th><th>Description</th><th>Cost</th><th>Date</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id}>
                <td>{l.id}</td>
                <td>{l.vehicle?.registrationNumber}</td>
                <td>{l.description}</td>
                <td>{l.cost}</td>
                <td>{l.date}</td>
                <td><span className={`badge badge-${l.status?.toLowerCase() === 'active' ? 'on_trip' : 'completed'}`}>{l.status}</span></td>
                <td>
                  {l.status === 'ACTIVE' && <button className="btn btn-success btn-sm" onClick={() => closeRecord(l.id)}>Close</button>}
                </td>
              </tr>
            ))}
            {logs.length === 0 && <tr><td colSpan={7} className="empty-state">No maintenance records yet</td></tr>}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>New Maintenance Record</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <label>Vehicle *</label>
                <select required value={form.vehicleId} onChange={(e) => setForm({ ...form, vehicleId: e.target.value })}>
                  <option value="">Select vehicle</option>
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>{v.registrationNumber} ({v.status})</option>
                  ))}
                </select>
              </div>
              <div className="form-row">
                <label>Description</label>
                <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Oil Change, Tire Rotation..." />
              </div>
              <div className="form-row">
                <label>Cost</label>
                <input type="number" value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} />
              </div>
              <div className="form-row">
                <label>Date</label>
                <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </div>
              {error && <div className="error-text">{error}</div>}
              <div className="form-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
