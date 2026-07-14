import React, { createContext, useContext, useState } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user')
    return stored ? JSON.parse(stored) : null
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const login = async (email, password) => {
    setLoading(true)
    setError('')
    try {
      const res = await api.post('/auth/login', { email, password })
      localStorage.setItem('token', res.data.token)
      localStorage.setItem('user', JSON.stringify(res.data.user))
      setUser(res.data.user)
      return true
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed')
      return false
    } finally {
      setLoading(false)
    }
  }

  const register = async (payload) => {
    setLoading(true)
    setError('')
    try {
      const res = await api.post('/auth/register', payload)
      localStorage.setItem('token', res.data.token)
      localStorage.setItem('user', JSON.stringify(res.data.user))
      setUser(res.data.user)
      return true
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed')
      return false
    } finally {
      setLoading(false)
    }
  }

  // identifier can be an email OR a mobile number
  const forgotPassword = async (identifier) => {
    setLoading(true)
    setError('')
    try {
      const res = await api.post('/auth/forgot-password', { identifier })
      return { ok: true, data: res.data }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send reset instructions')
      return { ok: false }
    } finally {
      setLoading(false)
    }
  }

  const resetPassword = async (token, newPassword) => {
    setLoading(true)
    setError('')
    try {
      const res = await api.post('/auth/reset-password', { token, newPassword })
      return { ok: true, data: res.data }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to reset password')
      return { ok: false }
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, forgotPassword, resetPassword, loading, error, setError }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
