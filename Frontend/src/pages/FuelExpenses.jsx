import React, { useEffect, useState } from 'react'
import api from '../services/api'

const emptyFuelForm = { vehicleId: '', liters: '', cost: '', date: '' }
const emptyExpenseForm = { vehicleId: '', type: 'TOLL', amount: '', date: '', description: '' }

export default function FuelExpenses() {
  const [tab, setTab] = useState('fuel')
  const [fuelLogs, setFuelLogs] = useState([])
  const [expenses, setExpenses] = useState([])
  const [vehicles, setVehicles] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [fuelForm, setFuelForm] = useState(emptyFuelForm)
  const [expenseForm, setExpenseForm] = useState(emptyExpenseForm)
  const [error, setError] = useState('')

  const load = async () => {
    const [fuelRes, expenseRes, vehiclesRes] = await Promise.all([
      api.get('/fuel-logs'),
      api.get('/expenses'),
      api.get('/vehicles')
    ])
    setFuelLogs(fuelRes.data)
    setExpenses(expenseRes.data)
    setVehicles(vehiclesRes.data)
  }

  useEffect(() => { load() }, [])

  const openCreate = () => {
    setFuelForm(emptyFuelForm)
    setExpenseForm(emptyExpenseForm)
    setError('')
    setShowModal(true)
  }

  const handleFuelSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await api.post('/fuel-logs', {
        ...fuelForm,
        vehicleId: Number(fuelForm.vehicleId),
        liters: fuelForm.liters ? Number(fuelForm.liters) : null,
        cost: fuelForm.cost ? Number(fuelForm.cost) : null
      })
      setShowModal(false)
      load()
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add fuel log')
    }
  }

  const handleExpenseSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await api.post('/expenses', {
        ...expenseForm,
        vehicleId: Number(expenseForm.vehicleId),
        amount: expenseForm.amount ? Number(expenseForm.amount) : null
      })
      setShowModal(false)
      load()
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add expense')
    }
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Fuel & Expense Management</div>
        <button className="btn btn-primary" onClick={openCreate}>+ Add {tab === 'fuel' ? 'Fuel Log' : 'Expense'}</button>
      </div>

      <div className="tabs">
        <button className={`tab-btn ${tab === 'fuel' ? 'active' : ''}`} onClick={() => setTab('fuel')}>Fuel Logs</button>
        <button className={`tab-btn ${tab === 'expenses' ? 'active' : ''}`} onClick={() => setTab('expenses')}>Other Expenses</button>
      </div>

      {tab === 'fuel' ? (
        <div className="card">
          <table>
            <thead><tr><th>#</th><th>Vehicle</th><th>Liters</th><th>Cost</th><th>Date</th></tr></thead>
            <tbody>
              {fuelLogs.map((f) => (
                <tr key={f.id}>
                  <td>{f.id}</td><td>{f.vehicle?.registrationNumber}</td><td>{f.liters}</td><td>{f.cost}</td><td>{f.date}</td>
                </tr>
              ))}
              {fuelLogs.length === 0 && <tr><td colSpan={5} className="empty-state">No fuel logs yet</td></tr>}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="card">
          <table>
            <thead><tr><th>#</th><th>Vehicle</th><th>Type</th><th>Amount</th><th>Date</th><th>Description</th></tr></thead>
            <tbody>
              {expenses.map((e) => (
                <tr key={e.id}>
                  <td>{e.id}</td><td>{e.vehicle?.registrationNumber}</td><td>{e.type}</td><td>{e.amount}</td><td>{e.date}</td><td>{e.description}</td>
                </tr>
              ))}
              {expenses.length === 0 && <tr><td colSpan={6} className="empty-state">No expenses yet</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {showModal && tab === 'fuel' && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Add Fuel Log</h3>
            <form onSubmit={handleFuelSubmit}>
              <div className="form-row">
                <label>Vehicle *</label>
                <select required value={fuelForm.vehicleId} onChange={(e) => setFuelForm({ ...fuelForm, vehicleId: e.target.value })}>
                  <option value="">Select vehicle</option>
                  {vehicles.map((v) => <option key={v.id} value={v.id}>{v.registrationNumber}</option>)}
                </select>
              </div>
              <div className="form-row">
                <label>Liters</label>
                <input type="number" value={fuelForm.liters} onChange={(e) => setFuelForm({ ...fuelForm, liters: e.target.value })} />
              </div>
              <div className="form-row">
                <label>Cost</label>
                <input type="number" value={fuelForm.cost} onChange={(e) => setFuelForm({ ...fuelForm, cost: e.target.value })} />
              </div>
              <div className="form-row">
                <label>Date</label>
                <input type="date" value={fuelForm.date} onChange={(e) => setFuelForm({ ...fuelForm, date: e.target.value })} />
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

      {showModal && tab === 'expenses' && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Add Expense</h3>
            <form onSubmit={handleExpenseSubmit}>
              <div className="form-row">
                <label>Vehicle *</label>
                <select required value={expenseForm.vehicleId} onChange={(e) => setExpenseForm({ ...expenseForm, vehicleId: e.target.value })}>
                  <option value="">Select vehicle</option>
                  {vehicles.map((v) => <option key={v.id} value={v.id}>{v.registrationNumber}</option>)}
                </select>
              </div>
              <div className="form-row">
                <label>Type</label>
                <select value={expenseForm.type} onChange={(e) => setExpenseForm({ ...expenseForm, type: e.target.value })}>
                  <option value="TOLL">Toll</option>
                  <option value="FINE">Fine</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
              <div className="form-row">
                <label>Amount</label>
                <input type="number" value={expenseForm.amount} onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })} />
              </div>
              <div className="form-row">
                <label>Date</label>
                <input type="date" value={expenseForm.date} onChange={(e) => setExpenseForm({ ...expenseForm, date: e.target.value })} />
              </div>
              <div className="form-row">
                <label>Description</label>
                <input value={expenseForm.description} onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })} />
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
