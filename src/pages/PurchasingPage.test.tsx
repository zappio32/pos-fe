import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  getManagedLocations,
  getProducts,
  getPurchaseOrders,
  getSuppliers,
  updateSupplier,
  type Supplier,
} from '../api/business'
import PurchasingPage from './PurchasingPage'

vi.mock('../api/business', () => ({
  cancelPurchaseOrder: vi.fn(),
  createPurchaseOrder: vi.fn(),
  createSupplier: vi.fn(),
  getManagedLocations: vi.fn(),
  getPurchaseOrders: vi.fn(),
  getSuppliers: vi.fn(),
  getProducts: vi.fn(),
  setPurchaseOrderStatus: vi.fn(),
  updatePurchaseOrder: vi.fn(),
  updateSupplier: vi.fn(),
}))

vi.mock('../auth/AuthContext', () => ({
  useAuth: () => ({
    session: {
      permissions: [
        'suppliers.read',
        'suppliers.manage',
        'purchases.read',
        'purchases.create',
        'purchases.update',
        'purchases.approve',
        'purchases.cancel',
      ],
    },
  }),
}))

const supplier: Supplier = {
  id: 'supplier-1',
  code: 'SUP-TEST',
  name: 'Acme Supplies',
  name_ar: null,
  phone: '+971500000001',
  email: 'acme@example.test',
  vat_trn: null,
  currency: 'AED',
  payment_terms_days: 30,
  delivery_time_days: null,
  address: null,
  address_ar: null,
  note: null,
  active: true,
}

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <PurchasingPage />
    </QueryClientProvider>,
  )
}

describe('PurchasingPage blocker fixes', () => {
  beforeEach(() => {
    vi.mocked(getSuppliers).mockReset().mockResolvedValue({ items: [supplier], total: 1 })
    vi.mocked(getPurchaseOrders).mockReset().mockResolvedValue({ items: [], total: 0 })
    vi.mocked(getManagedLocations).mockReset().mockResolvedValue([
      {
        id: 'location-1',
        name: 'Main Store',
        code: 'MAIN',
        location_type: 'store' as const,
        active: true,
        name_ar: null,
        contact_email: null,
        contact_phone: null,
        address: null,
        address_ar: null,
        emirate: null,
      },
    ])
    vi.mocked(getProducts).mockReset().mockResolvedValue({
      items: [{
        id: 'product-1',
        name: 'Test cable',
        name_ar: null,
        description: null,
        sku: null,
        barcode: null,
        category_id: null,
        brand_id: null,
        unit_id: 'unit-1',
        selling_price: '10.00',
        vat_code: 'SR',
        product_type: 'stocked',
        track_type: 'quantity',
        track_expiry: false,
        active: true,
      }],
      total: 1,
    })
    vi.mocked(updateSupplier).mockReset().mockResolvedValue(supplier)
  })

  it('allows editing an existing supplier through the existing API', async () => {
    renderPage()
    expect(await screen.findByText('Acme Supplies')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }))
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Updated Supplies' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    await waitFor(() => {
      expect(updateSupplier).toHaveBeenCalledWith(
        'supplier-1',
        expect.objectContaining({ name: 'Updated Supplies' }),
      )
    })
  })

  it('shows VAT and calculated totals when creating a purchase order', async () => {
    renderPage()
    fireEvent.click(await screen.findByRole('button', { name: 'orders' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Add purchase order' }))
    fireEvent.change(screen.getByLabelText('Supplier'), { target: { value: 'supplier-1' } })
    fireEvent.change(screen.getByLabelText('Deliver to'), { target: { value: 'location-1' } })
    fireEvent.change(screen.getByLabelText('Order date'), { target: { value: '2026-12-26' } })
    fireEvent.change(screen.getByLabelText('Product'), { target: { value: 'product-1' } })
    fireEvent.change(screen.getByLabelText('Quantity'), { target: { value: '2' } })
    fireEvent.change(screen.getByLabelText('Unit price'), { target: { value: '10.00' } })
    fireEvent.change(screen.getByLabelText('Discount %'), { target: { value: '10' } })

    expect((await screen.findAllByText('18.00')).length).toBeGreaterThanOrEqual(2)
    expect(screen.getByText('0.86')).toBeInTheDocument()
  })
})
