import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import { Loading } from '../../shared/ui/Loading'
import { useAuth } from './useAuth'

// Protège une page : redirige vers la connexion, puis revient ici une fois connecté.
export function RequireAuth({ children, admin = false }: { children: ReactNode; admin?: boolean }) {
  const { user, isLoading, isAdmin } = useAuth()
  const location = useLocation()

  if (isLoading) return <Loading />
  if (!user) return <Navigate to={`/connexion?retour=${encodeURIComponent(location.pathname + location.search)}`} replace />
  if (admin && !isAdmin) return <Navigate to="/" replace />
  return children
}
