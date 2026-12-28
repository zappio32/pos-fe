import { useCallback, type ReactNode } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  getSession,
  login as loginRequest,
  logout as logoutRequest,
  selectLocation as selectLocationRequest,
  type LoginInput,
} from '../api/identity'
import { AuthContext } from './AuthContext'

const sessionKey = ['auth', 'session'] as const

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const sessionQuery = useQuery({
    queryKey: sessionKey,
    queryFn: getSession,
  })

  const login = useCallback(
    async (input: LoginInput) => {
      await loginRequest(input)
      const session = await getSession()
      if (session === null) {
        throw new Error('The server did not establish an authenticated session')
      }
      queryClient.setQueryData(sessionKey, session)
    },
    [queryClient],
  )

  const logout = useCallback(async () => {
    await logoutRequest()
    queryClient.setQueryData(sessionKey, null)
  }, [queryClient])

  const selectLocation = useCallback(
    async (locationId: string) => {
      const session = await selectLocationRequest(locationId)
      queryClient.setQueryData(sessionKey, session)
    },
    [queryClient],
  )

  const refresh = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: sessionKey })
  }, [queryClient])

  return (
    <AuthContext.Provider
      value={{
        session: sessionQuery.data ?? null,
        isLoading: sessionQuery.isPending,
        error: sessionQuery.error,
        login,
        logout,
        selectLocation,
        refresh,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
