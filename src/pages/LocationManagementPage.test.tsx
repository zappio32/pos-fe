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

vi.mock('../auth/AuthContext', () => ({
  useAuth: () => ({
    session: { tenant_name: 'Example Company' },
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

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <LocationManagementPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('LocationManagementPage', () => {
  beforeEach(() => {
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
})
