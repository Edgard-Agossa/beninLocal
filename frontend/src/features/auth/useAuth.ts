import { use } from 'react'
import { AuthContext } from './AuthContext'

export function useAuth() {
  const auth = use(AuthContext)
  if (!auth) throw new Error('useAuth doit être utilisé dans un AuthProvider.')
  return auth
}
