import { createContext, useContext } from 'react'
import type { LoginInput, SessionResponse } from '../api/identity'

export interface AuthContextValue {
  session: SessionResponse | null
  isLoading: boolean
  error: Error | null
  login: (input: LoginInput) => Promise<void>
  logout: () => Promise<void>
  selectLocation: (locationId: string) => Promise<void>
  refresh: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext)
  if (value === null) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return value
}
