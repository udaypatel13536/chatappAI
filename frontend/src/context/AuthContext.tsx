import { createContext, useContext, useState, useEffect,
         type ReactNode } from 'react'
import { authApi, setToken } from '../api/api'
import type { User } from '../types'

interface AuthCtx {
  user:    User | null
  token:   string | null
  loading: boolean
  login:   (username: string, password: string) => Promise<void>
  register:(username: string, password: string, email: string) => Promise<void>
  logout:  () => void
}

const AuthContext = createContext<AuthCtx>(null!)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user,    setUser]    = useState<User | null>(null)
  const [token,   setTokenS]  = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  // Rehydrate on page refresh
  useEffect(() => {
    const saved = sessionStorage.getItem('token')
    if (!saved) { setLoading(false); return }

    setToken(saved)
    authApi.me()
      .then(({ user }) => { setUser(user); setTokenS(saved) })
      .catch(() => { sessionStorage.removeItem('token'); setToken(null) })
      .finally(() => setLoading(false))
  }, [])

  const _save = (t: string, u: User) => {
    sessionStorage.setItem('token', t)
    setToken(t); setUser(u); setTokenS(t)
  }

  const login = async (username: string, password: string) => {
    const data = await authApi.login(username, password)
    _save(data.token, data.user)
  }

  const register = async (username: string, password: string, email: string) => {
    const data = await authApi.register(username, password, email)
    _save(data.token, data.user)
  }

  const logout = () => {
    sessionStorage.removeItem('token')
    setToken(null); setUser(null); setTokenS(null)
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
