import React, { useEffect, useState } from 'react'
import api from '../services/api'

const emptyForm = {
  name: '', licenseNumber: '', licenseCategory: '', licenseExpiryDate: '',
  contactNumber: '', safetyScore: '', status: 'AVAILABLE'
}

export default function Drivers() {
  const [drivers, setDrivers] = useState([])
  const [statusFilter, setStatusFilter] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')

  const load = async () => {
    const params = {}
    if (statusFilter) params.status = statusFilter
    const res = await api.get('/drivers', { params })
    setDrivers(res.data)
  }

  useEffect(() => { load() }, [statusFilter])

  const openCreate = () => { setEditing(null); setForm(emptyForm); setError(''); setShowModal(true) }
  const openEdit = (d) => {
    setEditing(d)
    setForm({
      name: d.name || '', licenseNumber: d.licenseNumber || '', licenseCategory: d.licenseCategory || '',
      licenseExpiryDate: d.licenseExpiryDate || '', contactNumber: d.contactNumber || '',
      safetyScore: d.safetyScore ?? '', status: d.status
    })
    setError('')
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const payload = { ...form, safetyScore: form.safetyScore ? Number(form.safetyScore) : 100 }
    try {
      if (editing) {
        await api.put(`/drivers/${editing.id}`, payload)
      } else {
        await api.post('/drivers', payload)
      }
      setShowModal(false)
      load()
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save driver')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this driver?')) return
    await api.delete(`/drivers/${id}`)
    load()
  }

  const isExpired = (date) => date && new Date(date) < new Date()

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Driver Management</div>
        <button className="btn btn-primary" onClick={openCreate}>+ Add Driver</button>
      </div>

      <div className="filters">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All statuses</option>
          <option value="AVAILABLE">Available</option>
          <option value="ON_TRIP">On Trip</option>
          <option value="OFF_DUTY">Off Duty</option>
          <option value="SUSPENDED">Suspended</option>
        </select>
      </div>

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Name</th><th>License #</th><th>Category</th><th>License Expiry</th>
              <th>Contact</th><th>Safety Score</th><th>Status</th><th></th>
            </tr>
          </thead>
          <tbody>
            {drivers.map((d) => (
              <tr key={d.id}>
                <td>{d.name}</td>
                <td>{d.licenseNumber}</td>
                <td>{d.licenseCategory}</td>
                <td style={{ color: isExpired(d.licenseExpiryDate) ? 'var(--danger)' : 'inherit' }}>
                  {d.licenseExpiryDate} {isExpired(d.licenseExpiryDate) ? '(expired)' : ''}
                </td>
                <td>{d.contactNumber}</td>
                <td>{d.safetyScore}</td>
                <td><span className={`badge badge-${d.status?.toLowerCase()}`}>{d.status}</span></td>
                <td>
                  <button className="btn btn-ghost btn-sm" onClick={() => openEdit(d)}>Edit</button>{' '}
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(d.id)}>Delete</button>
                </td>
              </tr>
            ))}
            {drivers.length === 0 && <tr><td colSpan={8} className="empty-state">No drivers found</td></tr>}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>{editing ? 'Edit Driver' : 'Add Driver'}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <label>Name *</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="form-row">
                <label>License Number *</label>
                <input required value={form.licenseNumber} onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })} />
              </div>
              <div className="form-row">
                <label>License Category</label>
                <input value={form.licenseCategory} onChange={(e) => setForm({ ...form, licenseCategory: e.target.value })} placeholder="LMV, HMV..." />
              </div>
              <div className="form-row">
                <label>License Expiry Date</label>
                <input type="date" value={form.licenseExpiryDate} onChange={(e) => setForm({ ...form, licenseExpiryDate: e.target.value })} />
              </div>
              <div className="form-row">
                <label>Contact Number</label>
                <input value={form.contactNumber} onChange={(e) => setForm({ ...form, contactNumber: e.target.value })} />
              </div>
              <div className="form-row">
                <label>Safety Score</label>
                <input type="number" value={form.safetyScore} onChange={(e) => setForm({ ...form, safetyScore: e.target.value })} />
              </div>
              <div className="form-row">
                <label>Status</label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="AVAILABLE">Available</option>
                  <option value="ON_TRIP">On Trip</option>
                  <option value="OFF_DUTY">Off Duty</option>
                  <option value="SUSPENDED">Suspended</option>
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
