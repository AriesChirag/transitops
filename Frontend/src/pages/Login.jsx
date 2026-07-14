import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const demoUsers = [
  { label: 'Fleet Manager', email: 'manager@transitops.com' },
  { label: 'Driver', email: 'driver@transitops.com' },
  { label: 'Safety Officer', email: 'safety@transitops.com' },
  { label: 'Financial Analyst', email: 'finance@transitops.com' }
]

export default function Login() {
  const { login, loading, error } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    const ok = await login(email, password)
    if (ok) navigate('/')
  }

  const quickLogin = (demoEmail) => {
    setEmail(demoEmail)
    setPassword('password123')
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <h1>TransitOps</h1>
        <p>Smart Transport Operations Platform</p>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <label>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="form-row">
            <label>Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          {error && <div className="error-text">{error}</div>}

          <div style={{ textAlign: 'right', marginBottom: 14 }}>
            <Link to="/forgot-password" style={{ color: 'var(--accent)', fontSize: 12 }}>
              Forgot password?
            </Link>
          </div>

          <button className="btn btn-primary" style={{ width: '100%' }} type="submit" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p style={{ marginTop: 18, fontSize: 13 }}>
          Don't have an account? <Link to="/register" style={{ color: 'var(--accent)' }}>Register</Link>
        </p>

        <p style={{ marginTop: 18, marginBottom: 4, fontSize: 12 }}>Quick login (demo, password: password123)</p>
        <div className="demo-users">
          {demoUsers.map((u) => (
            <button key={u.email} type="button" className="btn btn-ghost btn-sm" onClick={() => quickLogin(u.email)}>
              {u.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
