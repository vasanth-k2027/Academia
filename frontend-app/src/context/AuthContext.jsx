import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const savedUser = localStorage.getItem('apas_user')
    if (savedUser) {
      try {
        const u = JSON.parse(savedUser)
        setUser(u)
        setIsAuthenticated(true)
      } catch {}
    }
    setLoading(false)
  }, [])

  const login = async (email, password) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })
      const data = await res.json()
      if (data.success) {
        setUser(data.user)
        setIsAuthenticated(true)
        localStorage.setItem('apas_user', JSON.stringify(data.user))
        localStorage.setItem('apas_token', data.token)
        return { success: true }
      }
      return { success: false, message: data.message }
    } catch {
      // Demo fallback
      if (password === 'demo123') {
        const u = { name: email.split('@')[0], email, role: 'student', student_id: 'DEMO001', department: 'CSE' }
        setUser(u); setIsAuthenticated(true)
        localStorage.setItem('apas_user', JSON.stringify(u))
        return { success: true }
      }
      return { success: false, message: 'Login failed. Use password: demo123' }
    }
  }

  const signup = async (formData) => {
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      const data = await res.json()
      if (data.success) {
        setUser(data.user); setIsAuthenticated(true)
        localStorage.setItem('apas_user', JSON.stringify(data.user))
        return { success: true }
      }
      return { success: false, message: data.message }
    } catch {
      const u = { ...formData, role: 'student' }
      setUser(u); setIsAuthenticated(true)
      localStorage.setItem('apas_user', JSON.stringify(u))
      return { success: true }
    }
  }

  const logout = () => {
    setUser(null); setIsAuthenticated(false)
    localStorage.removeItem('apas_user'); localStorage.removeItem('apas_token')
  }

  return <AuthContext.Provider value={{ user, isAuthenticated, loading, login, signup, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() { return useContext(AuthContext) }
