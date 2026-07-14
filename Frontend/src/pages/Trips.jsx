import React, { useEffect, useState } from 'react'
import api from '../services/api'

const emptyForm = { source: '', destination: '', vehicleId: '', driverId: '', cargoWeight: '', plannedDistance: '' }
const emptyCompleteForm = { actualDistance: '', fuelConsumed: '', finalOdometer: '' }

export default function Trips() {
  const [trips, setTrips] = useState([])
  const [vehicles, setVehicles] = useState([])
  const [drivers, setDrivers] = useState([])
  const [statusFilter, setStatusFilter] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [showCompleteModal, setShowCompleteModal] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [completeForm, setCompleteForm] = useState(emptyCompleteForm)
  const [error, setError] = useState('')

  const load = async () => {
    const params = {}
    if (statusFilter) params.status = statusFilter
    const [tripsRes, vehiclesRes, driversRes] = await Promise.all([
      api.get('/trips', { params }),
      api.get('/vehicles/available'),
      api.get('/drivers/available')
    ])
    setTrips(tripsRes.data)
    setVehicles(vehiclesRes.data)
    setDrivers(driversRes.data)
  }

  useEffect(() => { load() }, [statusFilter])

  const openCreate = () => { setForm(emptyForm); setError(''); setShowModal(true) }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await api.post('/trips', {
        ...form,
        vehicleId: Number(form.vehicleId),
        driverId: Number(form.driverId),
        cargoWeight: Number(form.cargoWeight),
        plannedDistance: form.plannedDistance ? Number(form.plannedDistance) : null
      })
      setShowModal(false)
      load()
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create trip')
    }
  }

  const dispatch = async (id) => {
    try {
      await api.post(`/trips/${id}/dispatch`)
      load()
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to dispatch trip')
    }
  }

  const cancel = async (id) => {
    if (!confirm('Cancel this trip?')) return
    try {
      await api.post(`/trips/${id}/cancel`)
      load()
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to cancel trip')
    }
  }

  const openComplete = (trip) => {
    setShowCompleteModal(trip)
    setCompleteForm(emptyCompleteForm)
    setError('')
  }

  const handleComplete = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await api.post(`/trips/${showCompleteModal.id}/complete`, {
        actualDistance: completeForm.actualDistance ? Number(completeForm.actualDistance) : null,
        fuelConsumed: completeForm.fuelConsumed ? Number(completeForm.fuelConsumed) : null,
        finalOdometer: completeForm.finalOdometer ? Number(completeForm.finalOdometer) : null
      })
      setShowCompleteModal(null)
      load()
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to complete trip')
    }
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Trip Management</div>
        <button className="btn btn-primary" onClick={openCreate}>+ Create Trip</button>
      </div>

      <div className="filters">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="DISPATCHED">Dispatched</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>#</th><th>Route</th><th>Vehicle</th><th>Driver</th>
              <th>Cargo (kg)</th><th>Distance</th><th>Status</th><th></th>
            </tr>
          </thead>
          <tbody>
            {trips.map((t) => (
              <tr key={t.id}>
                <td>{t.id}</td>
                <td>{t.source} → {t.destination}</td>
                <td>{t.vehicle?.registrationNumber}</td>
                <td>{t.driver?.name}</td>
                <td>{t.cargoWeight}</td>
                <td>{t.plannedDistance}</td>
                <td><span className={`badge badge-${t.status?.toLowerCase()}`}>{t.status}</span></td>
                <td>
                  {t.status === 'DRAFT' && <button className="btn btn-success btn-sm" onClick={() => dispatch(t.id)}>Dispatch</button>}{' '}
                  {t.status === 'DISPATCHED' && <button className="btn btn-primary btn-sm" onClick={() => openComplete(t)}>Complete</button>}{' '}
                  {(t.status === 'DRAFT' || t.status === 'DISPATCHED') && <button className="btn btn-danger btn-sm" onClick={() => cancel(t.id)}>Cancel</button>}
                </td>
              </tr>
            ))}
            {trips.length === 0 && <tr><td colSpan={8} className="empty-state">No trips found</td></tr>}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Create Trip</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <label>Source</label>
                <input value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} />
              </div>
              <div className="form-row">
                <label>Destination</label>
                <input value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })} />
              </div>
              <div className="form-row">
                <label>Vehicle (available only) *</label>
                <select required value={form.vehicleId} onChange={(e) => setForm({ ...form, vehicleId: e.target.value })}>
                  <option value="">Select vehicle</option>
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>{v.registrationNumber} — max {v.maxLoadCapacity}kg</option>
                  ))}
                </select>
              </div>
              <div className="form-row">
                <label>Driver (available only) *</label>
                <select required value={form.driverId} onChange={(e) => setForm({ ...form, driverId: e.target.value })}>
                  <option value="">Select driver</option>
                  {drivers.map((d) => (
                    <option key={d.id} value={d.id}>{d.name} — {d.licenseNumber}</option>
                  ))}
                </select>
              </div>
              <div className="form-row">
                <label>Cargo Weight (kg) *</label>
                <input required type="number" value={form.cargoWeight} onChange={(e) => setForm({ ...form, cargoWeight: e.target.value })} />
              </div>
              <div className="form-row">
                <label>Planned Distance (km)</label>
                <input type="number" value={form.plannedDistance} onChange={(e) => setForm({ ...form, plannedDistance: e.target.value })} />
              </div>
              {error && <div className="error-text">{error}</div>}
              <div className="form-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create Trip</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showCompleteModal && (
        <div className="modal-overlay" onClick={() => setShowCompleteModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Complete Trip #{showCompleteModal.id}</h3>
            <form onSubmit={handleComplete}>
              <div className="form-row">
                <label>Actual Distance (km)</label>
                <input type="number" value={completeForm.actualDistance} onChange={(e) => setCompleteForm({ ...completeForm, actualDistance: e.target.value })} />
              </div>
              <div className="form-row">
                <label>Fuel Consumed (liters)</label>
                <input type="number" value={completeForm.fuelConsumed} onChange={(e) => setCompleteForm({ ...completeForm, fuelConsumed: e.target.value })} />
              </div>
              <div className="form-row">
                <label>Final Odometer</label>
                <input type="number" value={completeForm.finalOdometer} onChange={(e) => setCompleteForm({ ...completeForm, finalOdometer: e.target.value })} />
              </div>
              {error && <div className="error-text">{error}</div>}
              <div className="form-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setShowCompleteModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Complete Trip</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
