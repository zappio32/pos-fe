import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  getLocations,
  getRoles,
  getUsers,
  updateUser,
  type UserSummary,
} from '../api/identity'
import UserManagementPage from './UserManagementPage'

vi.mock('../api/identity', () => ({
  createUser: vi.fn(),
  getLocations: vi.fn(),
  getRoles: vi.fn(),
  getUsers: vi.fn(),
  resendInvite: vi.fn(),
  sendPasswordReset: vi.fn(),
  updateUser: vi.fn(),
}))

vi.mock('../auth/AuthContext', () => ({
  useAuth: () => ({
    session: {
      user_id: 'owner-id',
      name: 'Owner',
      tenant_id: 'tenant-id',
      tenant_name: 'Tenant',
      role_code: 'owner',
      permissions: ['users.read', 'users.manage', 'roles.read', 'audit.read'],
      current_location_id: null,
      locations: [],
    },
    logout: vi.fn(),
    selectLocation: vi.fn(),
  }),
}))

const staffUser: UserSummary = {
  id: 'staff-id',
  name: 'Staff User',
  email: 'staff@example.test',
  user_identifier: 'staff-user',
  role_code: 'cashier',
  role_name: 'Cashier',
  account_status: 'active',
  membership_status: 'active',
  locations: [],
}

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <UserManagementPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('UserManagementPage', () => {
  beforeEach(() => {
    vi.mocked(getUsers).mockReset().mockResolvedValue({
      items: [staffUser],
      offset: 0,
      limit: 100,
      total: 1,
    })
    vi.mocked(getRoles).mockReset().mockResolvedValue([
      { code: 'owner', name: 'Owner', permissions: [] },
      { code: 'cashier', name: 'Cashier', permissions: [] },
    ])
    vi.mocked(getLocations).mockReset().mockResolvedValue([])
    vi.mocked(updateUser).mockReset()
  })

  it('shows edit User ID validation and does not submit invalid values', async () => {
    renderPage()

    await screen.findByText('Tenant users')
    fireEvent.click(screen.getByText('Edit user'))
    fireEvent.change(screen.getAllByLabelText('User ID')[1], {
      target: { value: 'x' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Save access' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Enter a User ID')
    expect(updateUser).not.toHaveBeenCalled()
  })
})
