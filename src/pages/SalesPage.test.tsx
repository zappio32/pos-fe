import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  getCustomers,
  getManagedLocations,
  getProducts,
  getSalesDeliveries,
  getSalesInvoices,
  getSalesOrders,
  getSalesQuotations,
  getCustomerTransactions,
} from '../api/business'
import SalesPage from './SalesPage'

vi.mock('../api/business', () => ({
  cancelSalesInvoice: vi.fn(),
  cancelSalesOrder: vi.fn(),
  convertSalesQuotation: vi.fn(),
  createCustomer: vi.fn(),
  createSalesDelivery: vi.fn(),
  createSalesInvoice: vi.fn(),
  createSalesOrder: vi.fn(),
  createSalesQuotation: vi.fn(),
  getCustomerTransactions: vi.fn(),
  getCustomers: vi.fn(),
  getManagedLocations: vi.fn(),
  getProducts: vi.fn(),
  getSalesDeliveries: vi.fn(),
  getSalesInvoices: vi.fn(),
  getSalesOrders: vi.fn(),
  getSalesQuotations: vi.fn(),
  postSalesInvoice: vi.fn(),
  setSalesDeliveryStatus: vi.fn(),
  setSalesOrderStatus: vi.fn(),
  setSalesQuotationStatus: vi.fn(),
  updateCustomer: vi.fn(),
  updateSalesOrder: vi.fn(),
  updateSalesQuotation: vi.fn(),
}))

vi.mock('../auth/AuthContext', () => ({
  useAuth: () => ({
    session: {
      permissions: ['sales.read', 'sales.manage', 'sales.approve', 'sales.cancel'],
    },
  }),
}))

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <SalesPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('SalesPage', () => {
  beforeEach(() => {
    vi.mocked(getCustomers).mockResolvedValue({
      items: [
        {
          id: 'customer-1',
          code: 'C00001',
          name: 'Example Customer',
          name_ar: null,
          customer_type: 'business',
          contact_person: null,
          contact_role: null,
          phone: '+971500000001',
          alternate_phone: null,
          email: null,
          vat_trn: null,
          currency: 'AED',
          payment_terms_days: 0,
          credit_limit: null,
          price_list: 'usual',
          address: null,
          address_ar: null,
          city: null,
          birthday_day: null,
          birthday_month: null,
          emirate: null,
          jurisdiction: null,
          country_code: null,
          street_building: null,
          state_or_province: null,
          legal_registration_type: null,
          legal_registration_number: null,
          issuing_authority: null,
          passport_country_code: null,
          e_invoicing_tin: null,
          note: null,
          active: true,
        },
      ],
      total: 1,
    })
    vi.mocked(getSalesQuotations).mockResolvedValue({ items: [], total: 0 })
    vi.mocked(getSalesOrders).mockResolvedValue({ items: [], total: 0 })
    vi.mocked(getSalesDeliveries).mockResolvedValue({ items: [], total: 0 })
    vi.mocked(getSalesInvoices).mockResolvedValue({ items: [], total: 0 })
    vi.mocked(getManagedLocations).mockResolvedValue([])
    vi.mocked(getProducts).mockResolvedValue({ items: [], total: 0 })
    vi.mocked(getCustomerTransactions).mockResolvedValue({ items: [] })
  })

  it('renders customer and sales document tabs', async () => {
    renderPage()
    expect(await screen.findByText('Example Customer')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'quotations' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'orders' })).toBeInTheDocument()
  })

  it('only offers confirmed-order products when creating a delivery', async () => {
    const confirmedOrder = {
      id: 'order-1',
      number: 'SO-001',
      customer_id: 'customer-1',
      location_id: 'location-1',
      order_date: '2026-12-26',
      delivery_wanted_by: null,
      customer_reference: null,
      sales_channel: 'business' as const,
      acquisition_source: 'not_asked',
      campaign_code: null,
      prices_include_tax: false,
      status: 'confirmed' as const,
      note: null,
      subtotal: '10.00',
      discount_total: '0.00',
      tax_total: '0.50',
      grand_total: '10.50',
      source_quotation_id: null,
      lines: [
        {
          id: 'line-1',
          product_id: 'product-1',
          unit_id: 'unit-1',
          product_name: 'Order product',
          sku: null,
          unit_code: 'EA',
          quantity: '1',
          unit_price: '10.00',
          discount_percent: '0',
          vat_code: 'SR' as const,
          tax_amount: '0.50',
          line_total: '10.50',
        },
      ],
    }
    vi.mocked(getSalesOrders).mockResolvedValue({
      items: [
        confirmedOrder,
        { ...confirmedOrder, id: 'order-2', number: 'SO-002', status: 'draft' as const },
      ],
      total: 2,
    })

    renderPage()
    fireEvent.click(await screen.findByRole('button', { name: 'deliveries' }))
    fireEvent.click(screen.getByRole('button', { name: 'Add delivery' }))

    const orderSelect = screen.getByRole('combobox', { name: 'Sales order' })
    expect(screen.getByRole('option', { name: 'SO-001' })).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: 'SO-002' })).not.toBeInTheDocument()
    fireEvent.change(orderSelect, { target: { value: 'order-1' } })
    expect(screen.getByRole('option', { name: 'Order product' })).toBeInTheDocument()
  })
})
