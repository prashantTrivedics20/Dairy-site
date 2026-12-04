import { useState, useEffect, createContext, useContext } from 'react'
import { api } from '../lib/api'
import type { User } from '../types'

// ── Context type ───────────────────────────────────────────────────────────
interface AuthContextValue {
  user:       User | null
  loading:    boolean
  isAdmin:    boolean
  isOwner:    boolean
  isStaff:    boolean
  isLoggedIn: boolean
  login:      (email: string, password: string) => Promise<{ redirectTo: string }>
  logout:     () => Promise<void>
  refresh:    () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

// ── Hook ──────────────────────────────────────────────────────────────────
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

// ── Provider state logic (used in AuthProvider component) ─────────────────
export function useAuthState() {
  const [user, setUser]       = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [hasChecked, setHasChecked] = useState(false)

  // On mount: check if session is still valid (only once)
  useEffect(() => {
    if (hasChecked) return // Only run once

    const checkAuth = async () => {
      try {
        // Try to get token from localStorage
        const token = localStorage.getItem('accessToken')
        if (token) {
          // Set the authorization header
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`
        }
        const res = await api.get('/auth/me')
        setUser(res.data)
      } catch (err) {
        // No active session, that's fine - user will login
        setUser(null)
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
      } finally {
        setLoading(false)
        setHasChecked(true)
      }
    }

    checkAuth()
  }, [hasChecked])

  async function login(email: string, password: string): Promise<{ redirectTo: string }> {
    const res = await api.post('/auth/login', { email, password })
    setUser(res.data.user)
    
    // Store tokens in localStorage
    if (res.data.accessToken) {
      localStorage.setItem('accessToken', res.data.accessToken)
      api.defaults.headers.common['Authorization'] = `Bearer ${res.data.accessToken}`
    }
    if (res.data.refreshToken) {
      localStorage.setItem('refreshToken', res.data.refreshToken)
    }
    
    return { redirectTo: res.data.redirectTo }
  }

  async function logout(): Promise<void> {
    try {
      await api.post('/auth/logout')
    } finally {
      setUser(null)
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
      delete api.defaults.headers.common['Authorization']
    }
  }

  async function refresh(): Promise<void> {
    try {
      const res = await api.get('/auth/me')
      setUser(res.data)
    } catch {
      setUser(null)
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
    }
  }

  return {
    user,
    loading,
    isAdmin:    user?.role === 'super_admin',
    isOwner:    user?.role === 'dairy_owner',
    isStaff:    user?.role === 'staff',
    isLoggedIn: !!user,
    login,
    logout,
    refresh,
  }
}
