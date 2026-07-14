import React, { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function ResetPassword() {
  const { resetPassword, loading, error } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const [token, setToken] = useState(searchParams.get('token') || '')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [localError, setLocalError] = useState('')
  const [done, setDone] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLocalError('')
    if (newPassword !== confirmPassword) {
      setLocalError('Passwords do not match')
      return
    }
    if (newPassword.length < 6) {
      setLocalError('Password must be at least 6 characters')
      return
    }
    const result = await resetPassword(token, newPassword)
    if (result.ok) {
      setDone(true)
      setTimeout(() => navigate('/login'), 1500)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <h1>Reset Password</h1>
        <p>Enter the reset token you received and choose a new password</p>

        {done ? (
          <p style={{ color: 'var(--success)', fontSize: 13 }}>
            Password reset successfully. Redirecting to login...
          </p>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <label>Reset Token</label>
              <input value={token} onChange={(e) => setToken(e.target.value)} required />
            </div>
            <div className="form-row">
              <label>New Password</label>
              <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={6} />
            </div>
            <div className="form-row">
              <label>Confirm New Password</label>
              <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required minLength={6} />
            </div>
            {(localError || error) && <div className="error-text">{localError || error}</div>}
            <button className="btn btn-primary" style={{ width: '100%' }} type="submit" disabled={loading}>
              {loading ? 'Resetting...' : 'Reset Password'}
            </button>
          </form>
        )}

        <p style={{ marginTop: 18, fontSize: 13 }}>
          <Link to="/login" style={{ color: 'var(--accent)' }}>Back to Sign in</Link>
        </p>
      </div>
    </div>
  )
}
