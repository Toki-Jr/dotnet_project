import { createContext, useContext, useState, useCallback } from 'react'
import api from '@/lib/axios'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = sessionStorage.getItem('user')
      return stored ? JSON.parse(stored) : null
    } catch {
      return null
    }
  })

  const stockerSession = (data) => {
    sessionStorage.setItem('token', data.token)
    sessionStorage.setItem('user', JSON.stringify({
      nom: data.nom,
      prenom: data.prenom,
      role: data.role,
      expiresAt: data.expiresAt,
    }))
    setUser({ nom: data.nom, prenom: data.prenom, role: data.role })
  }

  const login = useCallback(async (email, motDePasse) => {
    const { data } = await api.post('/auth/login', { email, motDePasse })
    stockerSession(data)
  }, [])

  const loginWithQr = useCallback(async (token) => {
    const { data } = await api.post('/auth/qrlogin', { token })
    stockerSession(data)
  }, [])

  // ✅ MODIFIÉ — devient async, informe le backend avant de vider le storage
  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout')
    } catch {
      // même en cas d'échec réseau, on déconnecte quand même localement
    } finally {
      sessionStorage.removeItem('token')
      sessionStorage.removeItem('user')
      setUser(null)
    }
  }, [])

  const isAdmin = user?.role === 'Admin'
  const isAgent = user?.role === 'Agent'
  const isAuthenticated = !!user

  return (
    <AuthContext.Provider value={{ user, login, loginWithQr, logout, isAdmin, isAgent, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth doit être utilisé dans AuthProvider')
  return ctx
}