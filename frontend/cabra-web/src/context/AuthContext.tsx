import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { authApi } from '../api/auth'
import type { UserDto } from '../types'

const STORAGE_KEY = 'cabra_auth'

interface StoredAuth {
  token: string
  user: UserDto
}

interface AuthContextValue {
  user: UserDto | null
  token: string | null
  loading: boolean
  login: (email: string, password: string) => Promise<UserDto>
  register: (email: string, password: string, fullName: string) => Promise<UserDto>
  logout: () => void
  isAdmin: boolean
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserDto | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      setLoading(false)
      return
    }
    try {
      const stored: StoredAuth = JSON.parse(raw)
      setToken(stored.token)
      setUser(stored.user)
      authApi.me(stored.token).then((u) => {
        setUser(u)
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ token: stored.token, user: u }))
      }).catch(() => {
        localStorage.removeItem(STORAGE_KEY)
        setToken(null)
        setUser(null)
      }).finally(() => setLoading(false))
    } catch {
      localStorage.removeItem(STORAGE_KEY)
      setLoading(false)
    }
  }, [])

  const persist = useCallback((t: string, u: UserDto) => {
    setToken(t)
    setUser(u)
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ token: t, user: u }))
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const res = await authApi.login(email, password)
    persist(res.token, res.user)
    return res.user
  }, [persist])

  const register = useCallback(async (email: string, password: string, fullName: string) => {
    const res = await authApi.register(email, password, fullName)
    persist(res.token, res.user)
    return res.user
  }, [persist])

  const logout = useCallback(() => {
    setToken(null)
    setUser(null)
    localStorage.removeItem(STORAGE_KEY)
  }, [])

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      login,
      register,
      logout,
      isAdmin: user?.role === 'Admin',
    }),
    [user, token, loading, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return ctx
}
