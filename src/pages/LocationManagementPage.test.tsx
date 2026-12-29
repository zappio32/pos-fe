import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  createLocation,
  getManagedLocations,
  updateLocation,
  type LocationDetails,
} from '../api/business'
import LocationManagementPage from './LocationManagementPage'

vi.mock('../api/business', () => ({
  createLocation: vi.fn(),
  getManagedLocations: vi.fn(),
  updateLocation: vi.fn(),
}))

const authMocks = vi.hoisted(() => ({
  role_code: 'owner',
  permissions: [] as string[],
}))

vi.mock('../auth/AuthContext', () => ({
  useAuth: () => ({
    session: {
      tenant_name: 'Example Company',
      role_code: authMocks.role_code,
      permissions: authMocks.permissions,
    },
  }),
}))

const branch: LocationDetails = {
  id: 'branch-id',
  name: 'Main Branch',
  code: 'MAIN',
  location_type: 'branch',
  active: true,
  name_ar: null,
  contact_email: null,
  contact_phone: null,
  address: null,
  address_ar: null,
  emirate: null,
}

const warehouse: LocationDetails = {
  id: 'warehouse-id',
  name: 'Main Warehouse',
  code: 'WAREHOUSE',
  location_type: 'warehouse',
  active: false,
  name_ar: null,
  contact_email: null,
  contact_phone: null,
  address: null,
  address_ar: null,
  emirate: null,
}

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })

  const page = () => (
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <LocationManagementPage />
      </MemoryRouter>
    </QueryClientProvider>
  )
  const result = render(page())
  return { ...result, rerenderPage: () => result.rerender(page()) }
}

describe('LocationManagementPage', () => {
  beforeEach(() => {
    authMocks.role_code = 'owner'
    authMocks.permissions = ['locations.read', 'locations.manage', 'company.read', 'users.read']
    vi.mocked(getManagedLocations).mockReset().mockResolvedValue([branch, warehouse])
    vi.mocked(createLocation).mockReset().mockResolvedValue(branch)
    vi.mocked(updateLocation).mockReset().mockResolvedValue(branch)
  })

  it('filters branches and other locations from the same location resource', async () => {
    renderPage()
    expect(await screen.findByText('Main Branch')).toBeInTheDocument()
    expect(screen.queryByText('Main Warehouse')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('tab', { name: 'Other locations' }))
    expect(await screen.findByText('Main Warehouse')).toBeInTheDocument()
    expect(screen.queryByText('Main Branch')).not.toBeInTheDocument()
    expect(getManagedLocations).toHaveBeenCalledOnce()
  })

  it('creates a branch using the shared locations API and can deactivate a location', async () => {
    renderPage()
    await screen.findByText('Main Branch')

    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'North Branch' } })
    fireEvent.change(screen.getByLabelText('Code'), { target: { value: 'NORTH' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    await waitFor(() => {
      expect(vi.mocked(createLocation).mock.calls[0]?.[0]).toEqual({
        name: 'North Branch',
        code: 'NORTH',
        name_ar: null,
        contact_email: null,
        contact_phone: null,
        address: null,
        address_ar: null,
        emirate: null,
        location_type: 'branch',
      })
    })

    fireEvent.click(screen.getByRole('button', { name: 'Deactivate' }))
    await waitFor(() => {
      expect(updateLocation).toHaveBeenCalledWith('branch-id', { active: false })
    })
  })

  it('shows management controls and links granted by the Owner session permissions', async () => {
    authMocks.role_code = 'owner'
    authMocks.permissions = ['locations.read', 'locations.manage', 'company.read', 'users.read']

    renderPage()

    expect(await screen.findByText('Main Branch')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Add branch' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Add' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Edit' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Deactivate' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Company profile' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Users' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('tab', { name: 'Other locations' }))
    expect(await screen.findByText('Main Warehouse')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Activate' })).toBeInTheDocument()
  })

  it('keeps the Admin location list read-only without unauthorized controls or links', async () => {
    authMocks.role_code = 'admin'
    authMocks.permissions = ['locations.read', 'users.read']

    renderPage()

    expect(screen.getByText('Loading branches and locations…')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Add branch' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Add' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Edit' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Activate' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Deactivate' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Company profile' })).not.toBeInTheDocument()

    expect(await screen.findByText('Main Branch')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Users' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Add branch' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Add' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Edit' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Activate' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Deactivate' })).not.toBeInTheDocument()
  })

  it('updates visibility when the authenticated session permissions change', async () => {
    authMocks.role_code = 'admin'
    authMocks.permissions = ['locations.read', 'users.read']
    const rendered = renderPage()

    expect(await screen.findByText('Main Branch')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Add' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Company profile' })).not.toBeInTheDocument()

    authMocks.permissions = ['locations.read', 'locations.manage', 'users.read']
    rendered.rerenderPage()

    expect(screen.getByRole('button', { name: 'Add' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Edit' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Company profile' })).not.toBeInTheDocument()

    authMocks.permissions = ['locations.read', 'locations.manage', 'company.read', 'users.read']
    rendered.rerenderPage()

    expect(screen.getByRole('link', { name: 'Company profile' })).toBeInTheDocument()

    authMocks.permissions = ['locations.read', 'users.read']
    rendered.rerenderPage()

    expect(screen.queryByRole('heading', { name: 'Add branch' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Add' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Edit' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Activate' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Deactivate' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Company profile' })).not.toBeInTheDocument()
    expect(screen.getByText('Main Branch')).toBeInTheDocument()
  })
})
