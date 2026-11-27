import { createContext } from 'react'
import type { CurrentUser } from '../../api/types'

export interface AuthContextValue {
  user: CurrentUser | null
  isLoading: boolean
  isAdmin: boolean
  signIn: (token: string, user: CurrentUser) => void
  signOut: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
