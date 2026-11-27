import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState, type ReactNode } from 'react'
import { tokenStore } from '../../api/client'
import { api } from '../../api/endpoints'
import type { CurrentUser } from '../../api/types'
import { AuthContext, type AuthContextValue } from './AuthContext'

async function fetchMe(): Promise<CurrentUser> {
  try {
    return await api.auth.me()
  } catch (error) {
    // Jeton expiré ou refusé : on l'oublie, l'utilisateur repart déconnecté.
    tokenStore.clear()
    throw error
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [hasToken, setHasToken] = useState(() => tokenStore.get() !== null)

  // Au chargement, on relit l'utilisateur à partir du jeton enregistré.
  const me = useQuery({ queryKey: ['auth', 'me'], queryFn: fetchMe, enabled: hasToken, retry: false, staleTime: Infinity })

  const value = useMemo<AuthContextValue>(() => {
    const user = hasToken && !me.isError ? me.data ?? null : null
    return {
      user,
      isLoading: hasToken && me.isPending,
      isAdmin: user?.role === 'Admin',
      signIn: (token: string, signedIn: CurrentUser) => {
        tokenStore.set(token)
        queryClient.setQueryData(['auth', 'me'], signedIn)
        setHasToken(true)
      },
      signOut: () => {
        tokenStore.clear()
        setHasToken(false)
        queryClient.clear()
      },
    }
  }, [hasToken, me.data, me.isError, me.isPending, queryClient])

  return <AuthContext value={value}>{children}</AuthContext>
}
