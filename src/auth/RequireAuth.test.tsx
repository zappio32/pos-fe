import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useAuth } from './AuthContext'
import RequireAuth from './RequireAuth'

vi.mock('./AuthContext', () => ({ useAuth: vi.fn() }))

describe('RequireAuth employee permissions', () => {
  beforeEach(() => {
    vi.mocked(useAuth).mockReset()
  })

  it('blocks users without the requested employee permission', () => {
    vi.mocked(useAuth).mockReturnValue({
      session: {
        user_id: 'user-1',
        name: 'Cashier',
        tenant_id: 'tenant-1',
        tenant_name: 'Tenant',
        role_code: 'cashier',
        permissions: [],
        current_location_id: null,
        locations: [],
      },
      isLoading: false,
      error: null,
      login: vi.fn(),
      logout: vi.fn(),
      selectLocation: vi.fn(),
      refresh: vi.fn(),
    })

    render(
      <RequireAuth permission="employees.manage">
        <p>Employee form</p>
      </RequireAuth>,
    )

    expect(screen.getByRole('heading', { name: 'Access denied' })).toBeInTheDocument()
    expect(screen.queryByText('Employee form')).not.toBeInTheDocument()
  })

  it('renders the employee page when the session has the requested permission', () => {
    const auth = {
      session: {
        user_id: 'user-1',
        name: 'HR Officer',
        tenant_id: 'tenant-1',
        tenant_name: 'Tenant',
        role_code: 'hr_officer',
        permissions: ['employees.manage'],
        current_location_id: null,
        locations: [],
      },
      isLoading: false,
      error: null,
      login: vi.fn(),
      logout: vi.fn(),
      selectLocation: vi.fn(),
      refresh: vi.fn(),
    }
    vi.mocked(useAuth).mockReturnValue(auth)

    render(
      <RequireAuth permission="employees.manage">
        <p>Employee form</p>
      </RequireAuth>,
    )
    fireEvent.click(screen.getByText('Employee form'))

    expect(screen.getByText('Employee form')).toBeInTheDocument()
  })
})
