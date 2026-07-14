import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function ForgotPassword() {
  const { forgotPassword, loading, error } = useAuth()
  const [identifier, setIdentifier] = useState('')
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    const result = await forgotPassword(identifier)
    if (result.ok) {
      setSent(true)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <h1>Forgot Password</h1>
        <p>Enter your email or mobile number to reset your password</p>

        {!sent ? (
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <label>Email or Mobile Number</label>
              <input
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="you@example.com or +91XXXXXXXXXX"
                required
              />
            </div>
            {error && <div className="error-text">{error}</div>}
            <button className="btn btn-primary" style={{ width: '100%' }} type="submit" disabled={loading}>
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>
        ) : (
          <p style={{ fontSize: 13, color: 'var(--text-dim)' }}>
            If an account exists for that email/mobile, a reset link has been sent.
            Check your inbox (and spam folder) for the reset link — it's valid for 30 minutes.
          </p>
        )}

        <p style={{ marginTop: 18, fontSize: 13 }}>
          <Link to="/login" style={{ color: 'var(--accent)' }}>Back to Sign in</Link>
        </p>
      </div>
    </div>
  )
}