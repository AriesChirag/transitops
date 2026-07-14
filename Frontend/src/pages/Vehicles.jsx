import React, { useEffect, useState } from 'react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext.jsx'

const emptyForm = {
  registrationNumber: '', name: '', type: '', maxLoadCapacity: '',
  odometer: '', acquisitionCost: '', region: '', status: 'AVAILABLE'
}

export default function Vehicles() {
  const { user } = useAuth()
  const canManage = user?.role === 'FLEET_MANAGER'

  const [vehicles, setVehicles] = useState([])
  const [filters, setFilters] = useState({ type: '', status: '', region: '' })
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')

  const load = async () => {
    const params = {}
    if (filters.type) params.type = filters.type
    if (filters.status) params.status = filters.status
    if (filters.region) params.region = filters.region
    const res = await api.get('/vehicles', { params })
    setVehicles(res.data)
  }

  useEffect(() => { load() }, [filters])

  const openCreate = () => { setEditing(null); setForm(emptyForm); setError(''); setShowModal(true) }
  const openEdit = (v) => {
    setEditing(v)
    setForm({
      registrationNumber: v.registrationNumber, name: v.name || '', type: v.type || '',
      maxLoadCapacity: v.maxLoadCapacity ?? '', odometer: v.odometer ?? '',
      acquisitionCost: v.acquisitionCost ?? '', region: v.region || '', status: v.status
    })
    setError('')
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const payload = {
      ...form,
      maxLoadCapacity: form.maxLoadCapacity ? Number(form.maxLoadCapacity) : null,
      odometer: form.odometer ? Number(form.odometer) : 0,
      acquisitionCost: form.acquisitionCost ? Number(form.acquisitionCost) : null
    }
    try {
      if (editing) {
        await api.put(`/vehicles/${editing.id}`, payload)
      } else {
        await api.post('/vehicles', payload)
      }
      setShowModal(false)
      load()
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save vehicle')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this vehicle?')) return
    await api.delete(`/vehicles/${id}`)
    load()
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Vehicle Registry</div>
        {canManage && (
          <button className="btn btn-primary" onClick={openCreate}>+ Add Vehicle</button>
        )}
      </div>

      <div className="filters">
        <input placeholder="Filter by type" value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value })} />
        <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
          <option value="">All statuses</option>
          <option value="AVAILABLE">Available</option>
          <option value="ON_TRIP">On Trip</option>
          <option value="IN_SHOP">In Shop</option>
          <option value="RETIRED">Retired</option>
        </select>
        <input placeholder="Filter by region" value={filters.region} onChange={(e) => setFilters({ ...filters, region: e.target.value })} />
      </div>

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Reg. Number</th><th>Name</th><th>Type</th><th>Max Load (kg)</th>
              <th>Odometer</th><th>Acquisition Cost</th><th>Region</th><th>Status</th>
              {canManage && <th></th>}
            </tr>
          </thead>
          <tbody>
            {vehicles.map((v) => (
              <tr key={v.id}>
                <td>{v.registrationNumber}</td>
                <td>{v.name}</td>
                <td>{v.type}</td>
                <td>{v.maxLoadCapacity}</td>
                <td>{v.odometer}</td>
                <td>{v.acquisitionCost}</td>
                <td>{v.region}</td>
                <td><span className={`badge badge-${v.status?.toLowerCase()}`}>{v.status}</span></td>
                {canManage && (
                  <td>
                    <button className="btn btn-ghost btn-sm" onClick={() => openEdit(v)}>Edit</button>{' '}
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(v.id)}>Delete</button>
                  </td>
                )}
              </tr>
            ))}
            {vehicles.length === 0 && (
              <tr><td colSpan={canManage ? 9 : 8} className="empty-state">No vehicles found</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && canManage && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>{editing ? 'Edit Vehicle' : 'Add Vehicle'}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <label>Registration Number *</label>
                <input required value={form.registrationNumber} onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })} />
              </div>
              <div className="form-row">
                <label>Name / Model</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="form-row">
                <label>Type</label>
                <input value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} placeholder="Van, Truck, Bus..." />
              </div>
              <div className="form-row">
                <label>Max Load Capacity (kg) *</label>
                <input required type="number" value={form.maxLoadCapacity} onChange={(e) => setForm({ ...form, maxLoadCapacity: e.target.value })} />
              </div>
              <div className="form-row">
                <label>Odometer</label>
                <input type="number" value={form.odometer} onChange={(e) => setForm({ ...form, odometer: e.target.value })} />
              </div>
              <div className="form-row">
                <label>Acquisition Cost</label>
                <input type="number" value={form.acquisitionCost} onChange={(e) => setForm({ ...form, acquisitionCost: e.target.value })} />
              </div>
              <div className="form-row">
                <label>Region</label>
                <input value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} />
              </div>
              <div className="form-row">
                <label>Status</label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="AVAILABLE">Available</option>
                  <option value="ON_TRIP">On Trip</option>
                  <option value="IN_SHOP">In Shop</option>
                  <option value="RETIRED">Retired</option>
                </select>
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
