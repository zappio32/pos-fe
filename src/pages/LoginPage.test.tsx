import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { LoginInput } from '../api/identity'
import LoginPage from './LoginPage'

const authMocks = vi.hoisted(() => ({
  login: vi.fn<(input: LoginInput) => Promise<void>>(),
}))

vi.mock('../auth/AuthContext', () => ({
  useAuth: () => ({
    login: authMocks.login,
    session: null,
    isLoading: false,
  }),
}))

function renderLoginPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('LoginPage', () => {
  beforeEach(() => {
    authMocks.login.mockReset()
  })

  it('validates required fields before making an authentication request', async () => {
    renderLoginPage()
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByText('Enter your company code')).toBeInTheDocument()
    expect(screen.getByText('Enter your User ID')).toBeInTheDocument()
    expect(authMocks.login).not.toHaveBeenCalled()
  })

  it('submits the tenant-scoped User ID and password without persisting credentials', async () => {
    authMocks.login.mockResolvedValue(undefined)
    renderLoginPage()
    fireEvent.change(screen.getByLabelText('Company code'), { target: { value: 'acme' } })
    fireEvent.change(screen.getByLabelText('User ID'), { target: { value: 'operator' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'strong password' } })
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    await waitFor(() => {
      expect(authMocks.login.mock.calls[0][0]).toEqual({
        tenant_code: 'acme',
        user_identifier: 'operator',
        password: 'strong password',
      })
    })
    expect(window.localStorage.length).toBe(0)
  })
})
