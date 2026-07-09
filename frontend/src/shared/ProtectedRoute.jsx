import { Navigate, Outlet } from 'react-router'
import { useAuth } from '@/context/AuthContext'

/**
 * ProtectedRoute — vérifie l'authentification et optionnellement le rôle requis
 * Usage :
 *   <ProtectedRoute />                    ← juste authentifié
 *   <ProtectedRoute requiredRole="Admin" /> ← Admin uniquement
 */
export default function ProtectedRoute({ requiredRole }) {
  const { isAuthenticated, user } = useAuth()

  if (!isAuthenticated) return <Navigate to="/login" replace />

  if (requiredRole && user?.role !== requiredRole)
    return <Navigate to="/dashboard" replace />

  return <Outlet />
}