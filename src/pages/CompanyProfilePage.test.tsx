import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  getCompanyProfile,
  updateCompanyProfile,
  type CompanyProfile,
} from '../api/business'
import CompanyProfilePage from './CompanyProfilePage'

const authMocks = vi.hoisted(() => ({ refresh: vi.fn<() => Promise<void>>() }))

vi.mock('../api/business', () => ({
  createLocation: vi.fn(),
  getCompanyProfile: vi.fn(),
  updateCompanyProfile: vi.fn(),
  updateLocation: vi.fn(),
}))

vi.mock('../auth/AuthContext', () => ({
  useAuth: () => ({ refresh: authMocks.refresh }),
}))

const profile: CompanyProfile = {
  id: 'tenant-id',
  name: 'Example Company',
  code: 'example',
  name_ar: null,
  contact_email: null,
  contact_phone: null,
  registered_address: null,
  vat_trn: null,
  vat_registered: false,
  emirate: null,
  jurisdiction: null,
  business_type: null,
}

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <CompanyProfilePage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('CompanyProfilePage', () => {
  beforeEach(() => {
    vi.mocked(getCompanyProfile).mockReset().mockResolvedValue(profile)
    vi.mocked(updateCompanyProfile).mockReset().mockResolvedValue(profile)
    authMocks.refresh.mockReset().mockResolvedValue(undefined)
  })

  it('keeps company code read-only and saves the tenant profile without sending the code', async () => {
    renderPage()

    await screen.findByDisplayValue('Example Company')
    const companyName = screen.getByLabelText('Company legal name')
    const companyCode = screen.getByDisplayValue('example') as HTMLInputElement
    expect(companyCode.readOnly).toBe(true)

    fireEvent.change(companyName, { target: { value: 'Updated Company' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save company profile' }))

    await waitFor(() => {
      expect(vi.mocked(updateCompanyProfile).mock.calls[0]?.[0]).toMatchObject({
        name: 'Updated Company',
      })
    })
    expect(vi.mocked(updateCompanyProfile).mock.calls[0]?.[0]).not.toHaveProperty('code')
    expect(await screen.findByRole('status')).toHaveTextContent('Company profile saved.')
    expect(authMocks.refresh).toHaveBeenCalledOnce()
  })

  it('rejects malformed TRNs before sending a profile update', async () => {
    renderPage()
    await screen.findByLabelText('Company legal name')
    fireEvent.change(screen.getByLabelText('VAT TRN'), { target: { value: '123' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save company profile' }))

    expect(await screen.findByText('Enter the 15-digit VAT TRN')).toBeInTheDocument()
    expect(updateCompanyProfile).not.toHaveBeenCalled()
  })
})
