import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { LoaderCircle, Plus } from 'lucide-react'
import { useState } from 'react'
import {
  convertSalesQuotation,
  cancelSalesOrder,
  cancelSalesInvoice,
  createCustomer,
  createSalesDelivery,
  createSalesOrder,
  createSalesInvoice,
  createSalesQuotation,
  getCustomers,
  getCustomerTransactions,
  getManagedLocations,
  getProducts,
  getSalesDeliveries,
  getSalesInvoices,
  getSalesOrders,
  getSalesQuotations,
  setSalesOrderStatus,
  setSalesQuotationStatus,
  setSalesDeliveryStatus,
  postSalesInvoice,
  updateCustomer,
  updateSalesOrder,
  updateSalesQuotation,
  type Customer,
  type CustomerTransactionList,
  type SalesOrder,
  type SalesQuotation,
} from '../api/business'
import { getApiErrorMessage } from '../api/errors'
import { useAuth } from '../auth/AuthContext'

type Tab = 'customers' | 'quotations' | 'orders' | 'deliveries' | 'invoices'
type SalesLineDraft = {
  product_id: string
  quantity: string
  unit_price: string
  discount_percent: string
}

const fieldClass =
  'mt-1.5 min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100'

function localToday(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

export default function SalesPage() {
  const queryClient = useQueryClient()
  const { session } = useAuth()
  const canManage = session?.permissions.includes('sales.manage') ?? false
  const canApprove = session?.permissions.includes('sales.approve') ?? false
  const canCancel = session?.permissions.includes('sales.cancel') ?? false
  const [tab, setTab] = useState<Tab>('customers')
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')

  const [customerForm, setCustomerForm] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
  const [customerName, setCustomerName] = useState('')
  const [customerCode, setCustomerCode] = useState('')
  const [customerNameAr, setCustomerNameAr] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [customerAlternatePhone, setCustomerAlternatePhone] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [customerType, setCustomerType] = useState<'business' | 'individual'>('business')
  const [customerContactPerson, setCustomerContactPerson] = useState('')
  const [customerContactRole, setCustomerContactRole] = useState('')
  const [customerVatTrn, setCustomerVatTrn] = useState('')
  const [customerCurrency, setCustomerCurrency] = useState<'AED' | 'SAR' | 'USD'>('AED')
  const [customerPaymentTerms, setCustomerPaymentTerms] = useState('0')
  const [customerCreditLimit, setCustomerCreditLimit] = useState('')
  const [customerPriceList, setCustomerPriceList] = useState<'usual' | 'retail' | 'wholesale'>('usual')
  const [customerAddress, setCustomerAddress] = useState('')
  const [customerAddressAr, setCustomerAddressAr] = useState('')
  const [customerCity, setCustomerCity] = useState('')
  const [customerBirthdayDay, setCustomerBirthdayDay] = useState('')
  const [customerBirthdayMonth, setCustomerBirthdayMonth] = useState('')
  const [customerEmirate, setCustomerEmirate] = useState('')
  const [customerJurisdiction, setCustomerJurisdiction] = useState('')
  const [customerCountryCode, setCustomerCountryCode] = useState('')
  const [customerStreetBuilding, setCustomerStreetBuilding] = useState('')
  const [customerStateProvince, setCustomerStateProvince] = useState('')
  const [customerLegalRegistrationType, setCustomerLegalRegistrationType] = useState('')
  const [customerLegalRegistrationNumber, setCustomerLegalRegistrationNumber] = useState('')
  const [customerIssuingAuthority, setCustomerIssuingAuthority] = useState('')
  const [customerPassportCountryCode, setCustomerPassportCountryCode] = useState('')
  const [customerEinvoicingTin, setCustomerEinvoicingTin] = useState('')
  const [customerNote, setCustomerNote] = useState('')
  const [customerActive, setCustomerActive] = useState(true)

  const [quoteForm, setQuoteForm] = useState(false)
  const [editingQuote, setEditingQuote] = useState<SalesQuotation | null>(null)
  const [quoteCustomerId, setQuoteCustomerId] = useState('')
  const [quoteLocationId, setQuoteLocationId] = useState('')
  const [quoteDate, setQuoteDate] = useState(() => localToday())
  const [quoteValidUntil, setQuoteValidUntil] = useState('')
  const [quoteSalesChannel, setQuoteSalesChannel] = useState<'business' | 'store' | 'online'>('business')
  const [quoteCustomerReference, setQuoteCustomerReference] = useState('')
  const [quoteAcquisitionSource, setQuoteAcquisitionSource] = useState('not_asked')
  const [quoteCampaignCode, setQuoteCampaignCode] = useState('')
  const [quoteNote, setQuoteNote] = useState('')
  const [quoteLines, setQuoteLines] = useState<SalesLineDraft[]>([
    { product_id: '', quantity: '1', unit_price: '0.00', discount_percent: '0' },
  ])
  const [quotePricesIncludeTax, setQuotePricesIncludeTax] = useState(true)

  const [orderForm, setOrderForm] = useState(false)
  const [editingOrder, setEditingOrder] = useState<SalesOrder | null>(null)
  const [orderCustomerId, setOrderCustomerId] = useState('')
  const [orderLocationId, setOrderLocationId] = useState('')
  const [orderDate, setOrderDate] = useState(() => localToday())
  const [orderDeliveryWantedBy, setOrderDeliveryWantedBy] = useState('')
  const [orderSalesChannel, setOrderSalesChannel] = useState<'business' | 'store' | 'online'>('business')
  const [orderCustomerReference, setOrderCustomerReference] = useState('')
  const [orderAcquisitionSource, setOrderAcquisitionSource] = useState('not_asked')
  const [orderCampaignCode, setOrderCampaignCode] = useState('')
  const [orderNote, setOrderNote] = useState('')
  const [orderLines, setOrderLines] = useState<SalesLineDraft[]>([
    { product_id: '', quantity: '1', unit_price: '0.00', discount_percent: '0' },
  ])
  const [orderPricesIncludeTax, setOrderPricesIncludeTax] = useState(true)

  const [deliveryForm, setDeliveryForm] = useState(false)
  const [deliveryCustomerId, setDeliveryCustomerId] = useState('')
  const [deliveryLocationId, setDeliveryLocationId] = useState('')
  const [deliveryOrderId, setDeliveryOrderId] = useState('')
  const [deliveryDate, setDeliveryDate] = useState(() => localToday())
  const [deliveryTimeSlot, setDeliveryTimeSlot] = useState('')
  const [deliveryDriver, setDeliveryDriver] = useState('')
  const [deliveryAddress, setDeliveryAddress] = useState('')
  const [deliveryLines, setDeliveryLines] = useState<Array<{ product_id: string; quantity: string }>>([
    { product_id: '', quantity: '1' },
  ])

  const [invoiceForm, setInvoiceForm] = useState(false)
  const [invoiceCustomerId, setInvoiceCustomerId] = useState('')
  const [invoiceLocationId, setInvoiceLocationId] = useState('')
  const [invoiceOrderId, setInvoiceOrderId] = useState('')
  const [invoiceDate, setInvoiceDate] = useState(() => localToday())
  const [invoiceDueDate, setInvoiceDueDate] = useState('')
  const [invoiceType, setInvoiceType] = useState<'invoice' | 'advance_tax_invoice'>('invoice')
  const [invoicePricesIncludeTax, setInvoicePricesIncludeTax] = useState(true)
  const [invoiceDeliveryIds, setInvoiceDeliveryIds] = useState<string[]>([])
  const [invoiceLines, setInvoiceLines] = useState<SalesLineDraft[]>([
    { product_id: '', quantity: '1', unit_price: '0.00', discount_percent: '0' },
  ])

  const customersQuery = useQuery({
    queryKey: ['sales', 'customers', search],
    queryFn: () => getCustomers(search),
  })
  const customerTransactionsQuery = useQuery<CustomerTransactionList>({
    queryKey: ['sales', 'customers', selectedCustomer?.id, 'transactions'],
    queryFn: () => getCustomerTransactions(selectedCustomer!.id),
    enabled: Boolean(selectedCustomer),
  })
  const quotationsQuery = useQuery({
    queryKey: ['sales', 'quotations', search],
    queryFn: () => getSalesQuotations(search),
  })
  const ordersQuery = useQuery({
    queryKey: ['sales', 'orders', search],
    queryFn: () => getSalesOrders(search),
  })
  const deliveryOrder = ordersQuery.data?.items.find((order) => order.id === deliveryOrderId)
  const deliveryProducts = deliveryOrder?.lines.filter(
    (line, index, lines) => lines.findIndex((candidate) => candidate.product_id === line.product_id) === index,
  ) ?? []
  const deliveriesQuery = useQuery({
    queryKey: ['sales', 'deliveries', search],
    queryFn: () => getSalesDeliveries('', search),
  })
  const invoicesQuery = useQuery({
    queryKey: ['sales', 'invoices', search],
    queryFn: () => getSalesInvoices('', '', search),
  })
  const locationsQuery = useQuery({
    queryKey: ['business', 'locations', 'all'],
    queryFn: getManagedLocations,
  })
  const productsQuery = useQuery({
    queryKey: ['catalogue', 'products', ''],
    queryFn: () => getProducts(),
  })

  const customerMutation = useMutation({
    mutationFn: () =>
      editingCustomer
        ? updateCustomer(editingCustomer.id, {
            name: customerName,
            name_ar: customerNameAr || null,
            customer_type: customerType,
            contact_person: customerContactPerson || null,
            contact_role: customerContactRole || null,
            phone: customerPhone || null,
            alternate_phone: customerAlternatePhone || null,
            email: customerEmail || null,
            vat_trn: customerVatTrn || null,
            currency: customerCurrency,
            payment_terms_days: Number(customerPaymentTerms),
            credit_limit: customerCreditLimit || null,
            price_list: customerPriceList,
            address: customerAddress || null,
            address_ar: customerAddressAr || null,
            city: customerCity || null,
            birthday_day: customerBirthdayDay ? Number(customerBirthdayDay) : null,
            birthday_month: customerBirthdayMonth ? Number(customerBirthdayMonth) : null,
            emirate: customerEmirate || null,
            jurisdiction: customerJurisdiction || null,
            country_code: customerCountryCode || null,
            street_building: customerStreetBuilding || null,
            state_or_province: customerStateProvince || null,
            legal_registration_type: customerLegalRegistrationType || null,
            legal_registration_number: customerLegalRegistrationNumber || null,
            issuing_authority: customerIssuingAuthority || null,
            passport_country_code: customerPassportCountryCode || null,
            e_invoicing_tin: customerEinvoicingTin || null,
            note: customerNote || null,
            active: customerActive,
          })
        : createCustomer({
            code: customerCode || null,
            name: customerName,
            name_ar: customerNameAr || null,
            customer_type: customerType,
            contact_person: customerContactPerson || null,
            contact_role: customerContactRole || null,
            phone: customerPhone || null,
            alternate_phone: customerAlternatePhone || null,
            email: customerEmail || null,
            vat_trn: customerVatTrn || null,
            currency: customerCurrency,
            payment_terms_days: Number(customerPaymentTerms),
            credit_limit: customerCreditLimit || null,
            price_list: customerPriceList,
            address: customerAddress || null,
            address_ar: customerAddressAr || null,
            city: customerCity || null,
            birthday_day: customerBirthdayDay ? Number(customerBirthdayDay) : null,
            birthday_month: customerBirthdayMonth ? Number(customerBirthdayMonth) : null,
            emirate: customerEmirate || null,
            jurisdiction: customerJurisdiction || null,
            country_code: customerCountryCode || null,
            street_building: customerStreetBuilding || null,
            state_or_province: customerStateProvince || null,
            legal_registration_type: customerLegalRegistrationType || null,
            legal_registration_number: customerLegalRegistrationNumber || null,
            issuing_authority: customerIssuingAuthority || null,
            passport_country_code: customerPassportCountryCode || null,
            e_invoicing_tin: customerEinvoicingTin || null,
            note: customerNote || null,
            active: customerActive,
          }),
    onSuccess: async () => {
      setCustomerForm(false)
      setEditingCustomer(null)
      setError('')
      await queryClient.invalidateQueries({ queryKey: ['sales', 'customers'] })
    },
    onError: (cause) => setError(getApiErrorMessage(cause, 'Could not save customer')),
  })

  const quoteMutation = useMutation({
    mutationFn: () =>
      editingQuote
        ? updateSalesQuotation(editingQuote.id, {
            customer_id: quoteCustomerId,
            location_id: quoteLocationId,
            quotation_date: quoteDate,
            valid_until: quoteValidUntil || null,
            sales_channel: quoteSalesChannel,
            customer_reference: quoteCustomerReference || null,
            acquisition_source: quoteAcquisitionSource,
            campaign_code: quoteCampaignCode || null,
            note: quoteNote || null,
            prices_include_tax: quotePricesIncludeTax,
            items: quoteLines,
          })
        : createSalesQuotation({
            customer_id: quoteCustomerId,
            location_id: quoteLocationId,
            quotation_date: quoteDate,
            valid_until: quoteValidUntil || null,
            sales_channel: quoteSalesChannel,
            customer_reference: quoteCustomerReference || null,
            acquisition_source: quoteAcquisitionSource,
            campaign_code: quoteCampaignCode || null,
            note: quoteNote || null,
            prices_include_tax: quotePricesIncludeTax,
            items: quoteLines,
          }),
    onSuccess: async () => {
      setQuoteForm(false)
      setEditingQuote(null)
      setError('')
      await queryClient.invalidateQueries({ queryKey: ['sales', 'quotations'] })
    },
    onError: (cause) => setError(getApiErrorMessage(cause, 'Could not save quotation')),
  })

  const quoteStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'sent' | 'accepted' | 'declined' | 'cancelled' }) =>
      setSalesQuotationStatus(id, status),
    onSuccess: async () => {
      setError('')
      await queryClient.invalidateQueries({ queryKey: ['sales', 'quotations'] })
    },
    onError: (cause) => setError(getApiErrorMessage(cause, 'Could not change quotation status')),
  })

  const convertMutation = useMutation({
    mutationFn: convertSalesQuotation,
    onSuccess: async () => {
      setError('')
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['sales', 'quotations'] }),
        queryClient.invalidateQueries({ queryKey: ['sales', 'orders'] }),
      ])
    },
    onError: (cause) => setError(getApiErrorMessage(cause, 'Could not convert quotation')),
  })

  const orderMutation = useMutation({
    mutationFn: () =>
      editingOrder
        ? updateSalesOrder(editingOrder.id, {
            customer_id: orderCustomerId,
            location_id: orderLocationId,
            order_date: orderDate,
            delivery_wanted_by: orderDeliveryWantedBy || null,
            customer_reference: orderCustomerReference || null,
            sales_channel: orderSalesChannel,
            acquisition_source: orderAcquisitionSource,
            campaign_code: orderCampaignCode || null,
            note: orderNote || null,
            prices_include_tax: orderPricesIncludeTax,
            items: orderLines,
          })
        : createSalesOrder({
            customer_id: orderCustomerId,
            location_id: orderLocationId,
            order_date: orderDate,
            delivery_wanted_by: orderDeliveryWantedBy || null,
            customer_reference: orderCustomerReference || null,
            sales_channel: orderSalesChannel,
            acquisition_source: orderAcquisitionSource,
            campaign_code: orderCampaignCode || null,
            note: orderNote || null,
            prices_include_tax: orderPricesIncludeTax,
            items: orderLines,
          }),
    onSuccess: async () => {
      setOrderForm(false)
      setEditingOrder(null)
      setError('')
      await queryClient.invalidateQueries({ queryKey: ['sales', 'orders'] })
    },
    onError: (cause) => setError(getApiErrorMessage(cause, 'Could not save sales order')),
  })

  const orderStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'waiting_for_approval' | 'confirmed' | 'partly_delivered' | 'delivered' | 'closed' | 'cancelled' }) =>
      setSalesOrderStatus(id, status),
    onSuccess: async () => {
      setError('')
      await queryClient.invalidateQueries({ queryKey: ['sales', 'orders'] })
    },
    onError: (cause) => setError(getApiErrorMessage(cause, 'Could not change sales order status')),
  })

  const orderCancelMutation = useMutation({
    mutationFn: cancelSalesOrder,
    onSuccess: async () => {
      setError('')
      await queryClient.invalidateQueries({ queryKey: ['sales', 'orders'] })
    },
    onError: (cause) => setError(getApiErrorMessage(cause, 'Could not cancel sales order')),
  })

  const deliveryMutation = useMutation({
    mutationFn: () =>
      createSalesDelivery({
        customer_id: deliveryCustomerId,
        location_id: deliveryLocationId,
        order_id: deliveryOrderId,
        delivery_date: deliveryDate,
        time_slot: deliveryTimeSlot || null,
        driver_or_fitter: deliveryDriver || null,
        delivery_address: deliveryAddress || null,
        items: deliveryLines,
      }),
    onSuccess: async () => {
      setDeliveryForm(false)
      setError('')
      await queryClient.invalidateQueries({ queryKey: ['sales', 'deliveries'] })
    },
    onError: (cause) => setError(getApiErrorMessage(cause, 'Could not create delivery')),
  })

  const deliveryStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'scheduled' | 'posted' | 'cancelled' }) =>
      setSalesDeliveryStatus(id, status),
    onSuccess: async () => {
      setError('')
      await queryClient.invalidateQueries({ queryKey: ['sales', 'deliveries'] })
    },
    onError: (cause) => setError(getApiErrorMessage(cause, 'Could not change delivery status')),
  })

  const invoiceMutation = useMutation({
    mutationFn: () =>
      createSalesInvoice({
        customer_id: invoiceCustomerId,
        location_id: invoiceLocationId,
        order_id: invoiceOrderId || null,
        delivery_ids: invoiceDeliveryIds,
        invoice_type: invoiceType,
        invoice_date: invoiceDate,
        due_date: invoiceDueDate || null,
        prices_include_tax: invoicePricesIncludeTax,
        items: invoiceLines,
      }),
    onSuccess: async () => {
      setInvoiceForm(false)
      setError('')
      await queryClient.invalidateQueries({ queryKey: ['sales', 'invoices'] })
    },
    onError: (cause) => setError(getApiErrorMessage(cause, 'Could not create invoice')),
  })

  const invoicePostMutation = useMutation({
    mutationFn: postSalesInvoice,
    onSuccess: async () => {
      setError('')
      await queryClient.invalidateQueries({ queryKey: ['sales', 'invoices'] })
    },
    onError: (cause) => setError(getApiErrorMessage(cause, 'Could not post invoice')),
  })

  const invoiceCancelMutation = useMutation({
    mutationFn: cancelSalesInvoice,
    onSuccess: async () => {
      setError('')
      await queryClient.invalidateQueries({ queryKey: ['sales', 'invoices'] })
    },
    onError: (cause) => setError(getApiErrorMessage(cause, 'Could not cancel invoice')),
  })

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8">
      <section className="mx-auto max-w-6xl rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">Sales</p>
            <h1 className="text-2xl font-semibold text-slate-900">Customers and sales documents</h1>
          </div>
          {canManage && (
            <button
              className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white"
              type="button"
              onClick={() => {
                if (tab === 'customers') {
                  setEditingCustomer(null)
                  setCustomerCode('')
                  setCustomerName('')
                  setCustomerNameAr('')
                  setCustomerPhone('')
                  setCustomerAlternatePhone('')
                  setCustomerEmail('')
                  setCustomerType('business')
                  setCustomerContactPerson('')
                  setCustomerContactRole('')
                  setCustomerVatTrn('')
                  setCustomerCurrency('AED')
                  setCustomerPaymentTerms('0')
                  setCustomerCreditLimit('')
                  setCustomerPriceList('usual')
                  setCustomerAddress('')
                  setCustomerAddressAr('')
                  setCustomerCity('')
                  setCustomerBirthdayDay('')
                  setCustomerBirthdayMonth('')
                  setCustomerEmirate('')
                  setCustomerJurisdiction('')
                  setCustomerCountryCode('')
                  setCustomerStreetBuilding('')
                  setCustomerStateProvince('')
                  setCustomerLegalRegistrationType('')
                  setCustomerLegalRegistrationNumber('')
                  setCustomerIssuingAuthority('')
                  setCustomerPassportCountryCode('')
                  setCustomerEinvoicingTin('')
                  setCustomerNote('')
                  setCustomerActive(true)
                  setCustomerForm(true)
                }
                if (tab === 'quotations') {
                  setEditingQuote(null)
                  setQuoteCustomerId('')
                  setQuoteLocationId('')
                  setQuoteDate(localToday())
                  setQuoteValidUntil('')
                  setQuoteSalesChannel('business')
                  setQuoteCustomerReference('')
                  setQuoteAcquisitionSource('not_asked')
                  setQuoteCampaignCode('')
                  setQuoteNote('')
                  setQuotePricesIncludeTax(true)
                  setQuoteLines([{ product_id: '', quantity: '1', unit_price: '0.00', discount_percent: '0' }])
                  setQuoteForm(true)
                }
                if (tab === 'orders') {
                  setEditingOrder(null)
                  setOrderCustomerId('')
                  setOrderLocationId('')
                  setOrderDate(localToday())
                  setOrderDeliveryWantedBy('')
                  setOrderSalesChannel('business')
                  setOrderCustomerReference('')
                  setOrderAcquisitionSource('not_asked')
                  setOrderCampaignCode('')
                  setOrderNote('')
                  setOrderPricesIncludeTax(true)
                  setOrderLines([{ product_id: '', quantity: '1', unit_price: '0.00', discount_percent: '0' }])
                  setOrderForm(true)
                }
                if (tab === 'deliveries') {
                  setDeliveryCustomerId('')
                  setDeliveryLocationId('')
                  setDeliveryOrderId('')
                  setDeliveryDate(localToday())
                  setDeliveryTimeSlot('')
                  setDeliveryDriver('')
                  setDeliveryAddress('')
                  setDeliveryLines([{ product_id: '', quantity: '1' }])
                  setDeliveryForm(true)
                }
                if (tab === 'invoices') {
                  setInvoiceCustomerId('')
                  setInvoiceLocationId('')
                  setInvoiceOrderId('')
                  setInvoiceDate(localToday())
                  setInvoiceDueDate('')
                  setInvoiceType('invoice')
                  setInvoicePricesIncludeTax(true)
                  setInvoiceDeliveryIds([])
                  setInvoiceLines([{ product_id: '', quantity: '1', unit_price: '0.00', discount_percent: '0' }])
                  setInvoiceForm(true)
                }
              }}
            >
              <Plus size={16} />Add {tab === 'customers' ? 'customer' : tab === 'quotations' ? 'quotation' : tab === 'orders' ? 'sales order' : tab === 'deliveries' ? 'delivery' : 'invoice'}
            </button>
          )}
        </div>

        <div className="mt-5 flex gap-2 border-b border-slate-200">
          {(['customers', 'quotations', 'orders', 'deliveries', 'invoices'] as Tab[]).map((item) => (
            <button
              key={item}
              className={`px-3 py-2 text-sm font-medium capitalize ${tab === item ? 'border-b-2 border-indigo-600 text-indigo-700' : 'text-slate-500'}`}
              type="button"
              onClick={() => setTab(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {error && <p className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
        <input className={`${fieldClass} mt-5 max-w-sm`} placeholder="Search" value={search} onChange={(event) => setSearch(event.target.value)} />

        {tab === 'customers' && (
          <div className="mt-4 overflow-x-auto">
            {customersQuery.isPending ? <p className="p-8 text-center text-sm text-slate-500">Loading customers…</p> : (
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase text-slate-500"><tr><th className="px-3 py-2">Name</th><th className="px-3 py-2">Code</th><th className="px-3 py-2">Phone</th><th className="px-3 py-2">Currency</th><th className="px-3 py-2">Status</th><th className="px-3 py-2">Actions</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {(customersQuery.data?.items ?? []).map((customer) => (
                    <tr key={customer.id}>
                      <td className="px-3 py-3 font-medium"><button className="text-indigo-700 hover:underline" type="button" onClick={() => setSelectedCustomer(customer)}>{customer.name}</button></td>
                      <td className="px-3 py-3">{customer.code}</td>
                      <td className="px-3 py-3">{customer.phone ?? '—'}</td>
                      <td className="px-3 py-3">{customer.currency}</td>
                      <td className="px-3 py-3">{customer.active ? 'Active' : 'Inactive'}</td>
                      <td className="px-3 py-3">{canManage && <button className="rounded border px-2 py-1" type="button" onClick={() => { setEditingCustomer(customer); setCustomerCode(customer.code); setCustomerName(customer.name); setCustomerNameAr(customer.name_ar ?? ''); setCustomerEmail(customer.email ?? ''); setCustomerPhone(customer.phone ?? ''); setCustomerAlternatePhone(customer.alternate_phone ?? ''); setCustomerType(customer.customer_type); setCustomerContactPerson(customer.contact_person ?? ''); setCustomerContactRole(customer.contact_role ?? ''); setCustomerVatTrn(customer.vat_trn ?? ''); setCustomerCurrency(customer.currency); setCustomerPaymentTerms(String(customer.payment_terms_days)); setCustomerCreditLimit(customer.credit_limit ?? ''); setCustomerPriceList(customer.price_list); setCustomerAddress(customer.address ?? ''); setCustomerAddressAr(customer.address_ar ?? ''); setCustomerCity(customer.city ?? ''); setCustomerBirthdayDay(customer.birthday_day ? String(customer.birthday_day) : ''); setCustomerBirthdayMonth(customer.birthday_month ? String(customer.birthday_month) : ''); setCustomerEmirate(customer.emirate ?? ''); setCustomerJurisdiction(customer.jurisdiction ?? ''); setCustomerCountryCode(customer.country_code ?? ''); setCustomerStreetBuilding(customer.street_building ?? ''); setCustomerStateProvince(customer.state_or_province ?? ''); setCustomerLegalRegistrationType(customer.legal_registration_type ?? ''); setCustomerLegalRegistrationNumber(customer.legal_registration_number ?? ''); setCustomerIssuingAuthority(customer.issuing_authority ?? ''); setCustomerPassportCountryCode(customer.passport_country_code ?? ''); setCustomerEinvoicingTin(customer.e_invoicing_tin ?? ''); setCustomerNote(customer.note ?? ''); setCustomerActive(customer.active); setCustomerForm(true) }}>Edit</button>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {(customersQuery.data?.items.length ?? 0) === 0 && !customersQuery.isPending && <p className="mt-4 text-sm text-slate-500">No customers yet.</p>}
          </div>
        )}

        {tab === 'quotations' && (
          <div className="mt-4 overflow-x-auto">
            {quotationsQuery.isPending ? <p className="p-8 text-center text-sm text-slate-500">Loading quotations…</p> : (
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase text-slate-500"><tr><th className="px-3 py-2">Number</th><th className="px-3 py-2">Date</th><th className="px-3 py-2">Total</th><th className="px-3 py-2">Status</th><th className="px-3 py-2">Actions</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {(quotationsQuery.data?.items ?? []).map((quotation) => (
                    <tr key={quotation.id}>
                      <td className="px-3 py-3 font-medium">{quotation.number}</td>
                      <td className="px-3 py-3">{quotation.quotation_date}</td>
                      <td className="px-3 py-3">{quotation.grand_total}</td>
                      <td className="px-3 py-3">{quotation.status.replaceAll('_', ' ')}</td>
                      <td className="px-3 py-3">
                        <div className="flex flex-wrap gap-2">
                          {canManage && quotation.status === 'draft' && <button className="rounded border px-2 py-1" type="button" onClick={() => quoteStatusMutation.mutate({ id: quotation.id, status: 'sent' })}>Send</button>}
                          {canApprove && quotation.status === 'sent' && <button className="rounded border px-2 py-1" type="button" onClick={() => quoteStatusMutation.mutate({ id: quotation.id, status: 'accepted' })}>Accept</button>}
                          {canApprove && quotation.status === 'sent' && <button className="rounded border px-2 py-1" type="button" onClick={() => quoteStatusMutation.mutate({ id: quotation.id, status: 'declined' })}>Decline</button>}
                          {canApprove && ['draft', 'sent', 'accepted', 'declined'].includes(quotation.status) && <button className="rounded border border-rose-300 px-2 py-1 text-rose-700" type="button" onClick={() => quoteStatusMutation.mutate({ id: quotation.id, status: 'cancelled' })}>Cancel</button>}
                          {canApprove && quotation.status === 'accepted' && <button className="rounded border px-2 py-1" type="button" onClick={() => convertMutation.mutate(quotation.id)}>Convert to order</button>}
                          {canManage && quotation.status === 'draft' && <button className="rounded border px-2 py-1" type="button" onClick={() => { setEditingQuote(quotation); setQuoteCustomerId(quotation.customer_id); setQuoteLocationId(quotation.location_id); setQuoteDate(quotation.quotation_date); setQuoteValidUntil(quotation.valid_until ?? ''); setQuoteSalesChannel(quotation.sales_channel); setQuoteCustomerReference(quotation.customer_reference ?? ''); setQuoteAcquisitionSource(quotation.acquisition_source); setQuoteCampaignCode(quotation.campaign_code ?? ''); setQuoteNote(quotation.note ?? ''); setQuotePricesIncludeTax(quotation.prices_include_tax); setQuoteLines(quotation.lines.length ? quotation.lines.map((line) => ({ product_id: line.product_id, quantity: line.quantity, unit_price: line.unit_price, discount_percent: line.discount_percent })) : [{ product_id: '', quantity: '1', unit_price: '0.00', discount_percent: '0' }]); setQuoteForm(true) }}>Edit</button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {(quotationsQuery.data?.items.length ?? 0) === 0 && !quotationsQuery.isPending && <p className="mt-4 text-sm text-slate-500">No quotations yet.</p>}
          </div>
        )}

        {tab === 'orders' && (
          <div className="mt-4 overflow-x-auto">
            {ordersQuery.isPending ? <p className="p-8 text-center text-sm text-slate-500">Loading sales orders…</p> : (
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase text-slate-500"><tr><th className="px-3 py-2">Number</th><th className="px-3 py-2">Date</th><th className="px-3 py-2">Total</th><th className="px-3 py-2">Status</th><th className="px-3 py-2">Actions</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {(ordersQuery.data?.items ?? []).map((order) => (
                    <tr key={order.id}>
                      <td className="px-3 py-3 font-medium">{order.number}</td>
                      <td className="px-3 py-3">{order.order_date}</td>
                      <td className="px-3 py-3">{order.grand_total}</td>
                      <td className="px-3 py-3">{order.status.replaceAll('_', ' ')}</td>
                      <td className="px-3 py-3">
                        <div className="flex flex-wrap gap-2">
                          {canApprove && order.status === 'draft' && <button className="rounded border px-2 py-1" type="button" onClick={() => orderStatusMutation.mutate({ id: order.id, status: 'waiting_for_approval' })}>Submit</button>}
                          {canApprove && order.status === 'waiting_for_approval' && <button className="rounded border px-2 py-1" type="button" onClick={() => orderStatusMutation.mutate({ id: order.id, status: 'confirmed' })}>Approve</button>}
                          {canApprove && order.status === 'confirmed' && <button className="rounded border px-2 py-1" type="button" onClick={() => orderStatusMutation.mutate({ id: order.id, status: 'partly_delivered' })}>Partly delivered</button>}
                          {canApprove && ['confirmed', 'partly_delivered'].includes(order.status) && <button className="rounded border px-2 py-1" type="button" onClick={() => orderStatusMutation.mutate({ id: order.id, status: 'delivered' })}>Mark delivered</button>}
                          {canApprove && ['delivered', 'partly_delivered'].includes(order.status) && <button className="rounded border px-2 py-1" type="button" onClick={() => orderStatusMutation.mutate({ id: order.id, status: 'closed' })}>Close</button>}
                          {canManage && order.status === 'draft' && <button className="rounded border px-2 py-1" type="button" onClick={() => { setEditingOrder(order); setOrderCustomerId(order.customer_id); setOrderLocationId(order.location_id); setOrderDate(order.order_date); setOrderDeliveryWantedBy(order.delivery_wanted_by ?? ''); setOrderSalesChannel(order.sales_channel); setOrderCustomerReference(order.customer_reference ?? ''); setOrderAcquisitionSource(order.acquisition_source); setOrderCampaignCode(order.campaign_code ?? ''); setOrderNote(order.note ?? ''); setOrderPricesIncludeTax(order.prices_include_tax); setOrderLines(order.lines.length ? order.lines.map((line) => ({ product_id: line.product_id, quantity: line.quantity, unit_price: line.unit_price, discount_percent: line.discount_percent })) : [{ product_id: '', quantity: '1', unit_price: '0.00', discount_percent: '0' }]); setOrderForm(true) }}>Edit</button>}
                          {canCancel && ['draft', 'waiting_for_approval', 'confirmed', 'partly_delivered', 'delivered'].includes(order.status) && <button className="rounded border border-rose-300 px-2 py-1 text-rose-700" type="button" onClick={() => orderCancelMutation.mutate(order.id)}>Cancel</button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {(ordersQuery.data?.items.length ?? 0) === 0 && !ordersQuery.isPending && <p className="mt-4 text-sm text-slate-500">No sales orders yet.</p>}
          </div>
        )}

        {tab === 'deliveries' && (
          <div className="mt-4 overflow-x-auto">
            {deliveriesQuery.isPending ? <p className="p-8 text-center text-sm text-slate-500">Loading deliveries…</p> : (
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase text-slate-500"><tr><th className="px-3 py-2">Number</th><th className="px-3 py-2">Delivery date</th><th className="px-3 py-2">Time slot</th><th className="px-3 py-2">Driver/fitter</th><th className="px-3 py-2">Status</th><th className="px-3 py-2">Actions</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {(deliveriesQuery.data?.items ?? []).map((delivery) => (
                    <tr key={delivery.id}>
                      <td className="px-3 py-3 font-medium">{delivery.number ?? 'Draft'}</td>
                      <td className="px-3 py-3">{delivery.delivery_date}</td>
                      <td className="px-3 py-3">{delivery.time_slot ?? '—'}</td>
                      <td className="px-3 py-3">{delivery.driver_or_fitter ?? '—'}</td>
                      <td className="px-3 py-3">{delivery.status}</td>
                      <td className="px-3 py-3">
                        <div className="flex gap-2">
                          {canApprove && delivery.status === 'draft' && <button disabled={deliveryStatusMutation.isPending} className="rounded border px-2 py-1" type="button" onClick={() => deliveryStatusMutation.mutate({ id: delivery.id, status: 'scheduled' })}>Schedule</button>}
                          {canApprove && delivery.status === 'scheduled' && <span className="text-xs text-slate-500">Posting unavailable</span>}
                          {canCancel && delivery.status !== 'posted' && delivery.status !== 'cancelled' && <button disabled={deliveryStatusMutation.isPending} className="rounded border border-rose-300 px-2 py-1 text-rose-700" type="button" onClick={() => deliveryStatusMutation.mutate({ id: delivery.id, status: 'cancelled' })}>Cancel</button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {(deliveriesQuery.data?.items.length ?? 0) === 0 && !deliveriesQuery.isPending && <p className="mt-4 text-sm text-slate-500">No deliveries yet.</p>}
          </div>
        )}

        {tab === 'invoices' && (
          <div className="mt-4 overflow-x-auto">
            {invoicesQuery.isPending ? <p className="p-8 text-center text-sm text-slate-500">Loading invoices…</p> : (
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase text-slate-500"><tr><th className="px-3 py-2">Number</th><th className="px-3 py-2">Date</th><th className="px-3 py-2">Type</th><th className="px-3 py-2">Total</th><th className="px-3 py-2">Status</th><th className="px-3 py-2">Actions</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {(invoicesQuery.data?.items ?? []).map((invoice) => (
                    <tr key={invoice.id}>
                      <td className="px-3 py-3 font-medium">{invoice.number ?? 'Draft'}</td>
                      <td className="px-3 py-3">{invoice.invoice_date}</td>
                      <td className="px-3 py-3">{invoice.invoice_type.replaceAll('_', ' ')}</td>
                      <td className="px-3 py-3">{invoice.grand_total}</td>
                      <td className="px-3 py-3">{invoice.status}</td>
                      <td className="px-3 py-3">
                        <div className="flex gap-2">
                          {canApprove && invoice.status === 'draft' && <button disabled={invoicePostMutation.isPending} className="rounded border px-2 py-1" type="button" onClick={() => invoicePostMutation.mutate(invoice.id)}>Post</button>}
                          {canCancel && invoice.status === 'draft' && <button disabled={invoiceCancelMutation.isPending} className="rounded border border-rose-300 px-2 py-1 text-rose-700" type="button" onClick={() => invoiceCancelMutation.mutate(invoice.id)}>Cancel</button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {(invoicesQuery.data?.items.length ?? 0) === 0 && !invoicesQuery.isPending && <p className="mt-4 text-sm text-slate-500">No invoices yet.</p>}
          </div>
        )}

        {selectedCustomer && (
          <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4">
            <section className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase text-indigo-600">{selectedCustomer.customer_type}</p>
                  <h2 className="text-lg font-semibold">{selectedCustomer.name}</h2>
                  <p className="mt-1 text-sm text-slate-500">{selectedCustomer.code}</p>
                </div>
                <button type="button" className="rounded-lg border px-3 py-2 text-sm" onClick={() => setSelectedCustomer(null)}>Close</button>
              </div>
              <dl className="mt-4 grid gap-3 rounded-lg border p-4 text-sm md:grid-cols-2">
                <div><dt className="text-slate-500">Phone</dt><dd>{selectedCustomer.phone ?? '—'}</dd></div>
                <div><dt className="text-slate-500">Email</dt><dd>{selectedCustomer.email ?? '—'}</dd></div>
                <div><dt className="text-slate-500">Currency</dt><dd>{selectedCustomer.currency}</dd></div>
                <div><dt className="text-slate-500">Payment terms</dt><dd>{selectedCustomer.payment_terms_days} days</dd></div>
                <div><dt className="text-slate-500">Credit limit</dt><dd>{selectedCustomer.credit_limit ?? 'No limit'}</dd></div>
                <div><dt className="text-slate-500">Price list</dt><dd>{selectedCustomer.price_list}</dd></div>
                <div><dt className="text-slate-500">Address</dt><dd>{selectedCustomer.address ?? '—'}</dd></div>
                <div><dt className="text-slate-500">VAT TRN</dt><dd>{selectedCustomer.vat_trn ?? '—'}</dd></div>
              </dl>
              <h3 className="mt-5 font-semibold">Document history</h3>
              {customerTransactionsQuery.isPending ? (
                <p className="mt-3 text-sm text-slate-500">Loading transactions…</p>
              ) : (
                <table className="mt-3 w-full text-left text-sm">
                  <thead className="border-b text-xs uppercase text-slate-500"><tr><th className="px-2 py-2">Type</th><th className="px-2 py-2">Number</th><th className="px-2 py-2">Date</th><th className="px-2 py-2">Status</th><th className="px-2 py-2">Total</th></tr></thead>
                  <tbody className="divide-y">{(customerTransactionsQuery.data?.items ?? []).map((transaction) => (
                    <tr key={`${transaction.kind}-${transaction.id}`}><td className="px-2 py-2">{transaction.kind === 'quotation' ? 'Quotation' : 'Sales order'}</td><td className="px-2 py-2">{transaction.number}</td><td className="px-2 py-2">{transaction.document_date}</td><td className="px-2 py-2">{transaction.status.replaceAll('_', ' ')}</td><td className="px-2 py-2">{transaction.grand_total}</td></tr>
                  ))}</tbody>
                </table>
              )}
              {(customerTransactionsQuery.data?.items.length ?? 0) === 0 && !customerTransactionsQuery.isPending && <p className="mt-3 text-sm text-slate-500">No quotations or sales orders yet.</p>}
            </section>
          </div>
        )}

        {customerForm && (
          <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4">
            <form className="w-full max-w-2xl rounded-xl bg-white p-5" onSubmit={(event) => { event.preventDefault(); customerMutation.mutate() }}>
              <h2 className="text-lg font-semibold">{editingCustomer ? 'Edit customer' : 'Add customer'}</h2>
              <div className="mt-4 max-h-[65vh] overflow-y-auto pr-1">
                <div className="grid gap-3 md:grid-cols-2">
                  <label className="block"><span className="text-xs font-medium">Code</span><input className={fieldClass} value={customerCode} disabled={Boolean(editingCustomer)} onChange={(event) => setCustomerCode(event.target.value)} placeholder="Leave blank for next number" /></label>
                  <label className="block"><span className="text-xs font-medium">Name</span><input className={fieldClass} required value={customerName} onChange={(event) => setCustomerName(event.target.value)} /></label>
                  <label className="block"><span className="text-xs font-medium">Name (Arabic)</span><input className={fieldClass} dir="auto" value={customerNameAr} onChange={(event) => setCustomerNameAr(event.target.value)} /></label>
                  <label className="block"><span className="text-xs font-medium">Type</span><select className={fieldClass} value={customerType} onChange={(event) => setCustomerType(event.target.value as 'business' | 'individual')}><option value="business">Business</option><option value="individual">Individual</option></select></label>
                  <label className="block"><span className="text-xs font-medium">Contact person</span><input className={fieldClass} value={customerContactPerson} onChange={(event) => setCustomerContactPerson(event.target.value)} /></label>
                  <label className="block"><span className="text-xs font-medium">Their role</span><input className={fieldClass} value={customerContactRole} onChange={(event) => setCustomerContactRole(event.target.value)} /></label>
                  <label className="block"><span className="text-xs font-medium">Phone</span><input className={fieldClass} value={customerPhone} onChange={(event) => setCustomerPhone(event.target.value)} /></label>
                  <label className="block"><span className="text-xs font-medium">Alternate phone</span><input className={fieldClass} value={customerAlternatePhone} onChange={(event) => setCustomerAlternatePhone(event.target.value)} /></label>
                  <label className="block"><span className="text-xs font-medium">Email</span><input className={fieldClass} type="email" value={customerEmail} onChange={(event) => setCustomerEmail(event.target.value)} /></label>
                  <label className="block"><span className="text-xs font-medium">VAT TRN</span><input className={fieldClass} value={customerVatTrn} onChange={(event) => setCustomerVatTrn(event.target.value)} /></label>
                  <label className="block"><span className="text-xs font-medium">Currency</span><select className={fieldClass} value={customerCurrency} onChange={(event) => setCustomerCurrency(event.target.value as 'AED' | 'SAR' | 'USD')}><option value="AED">AED</option><option value="SAR">SAR</option><option value="USD">USD</option></select></label>
                  <label className="block"><span className="text-xs font-medium">Payment terms (days)</span><input className={fieldClass} type="number" min="0" value={customerPaymentTerms} onChange={(event) => setCustomerPaymentTerms(event.target.value)} /></label>
                  <label className="block"><span className="text-xs font-medium">Credit limit</span><input className={fieldClass} type="number" min="0" step="0.01" value={customerCreditLimit} onChange={(event) => setCustomerCreditLimit(event.target.value)} /></label>
                  <label className="block"><span className="text-xs font-medium">Price list</span><select className={fieldClass} value={customerPriceList} onChange={(event) => setCustomerPriceList(event.target.value as 'usual' | 'retail' | 'wholesale')}><option value="usual">Usual</option><option value="retail">Retail</option><option value="wholesale">Wholesale</option></select></label>
                  <label className="block"><span className="text-xs font-medium">Address</span><input className={fieldClass} value={customerAddress} onChange={(event) => setCustomerAddress(event.target.value)} /></label>
                  <label className="block"><span className="text-xs font-medium">Address (Arabic)</span><input className={fieldClass} dir="auto" value={customerAddressAr} onChange={(event) => setCustomerAddressAr(event.target.value)} /></label>
                  <label className="block"><span className="text-xs font-medium">City</span><input className={fieldClass} value={customerCity} onChange={(event) => setCustomerCity(event.target.value)} /></label>
                  <label className="block"><span className="text-xs font-medium">Birthday day</span><input className={fieldClass} type="number" min="1" max="31" value={customerBirthdayDay} onChange={(event) => setCustomerBirthdayDay(event.target.value)} /></label>
                  <label className="block"><span className="text-xs font-medium">Birthday month</span><input className={fieldClass} type="number" min="1" max="12" value={customerBirthdayMonth} onChange={(event) => setCustomerBirthdayMonth(event.target.value)} /></label>
                  <label className="block"><span className="text-xs font-medium">Emirate</span><select className={fieldClass} value={customerEmirate} onChange={(event) => setCustomerEmirate(event.target.value)}><option value="">Select emirate</option>{['Abu Dhabi','Dubai','Sharjah','Ajman','Umm Al Quwain','Ras Al Khaimah','Fujairah'].map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
                  <label className="block"><span className="text-xs font-medium">Jurisdiction</span><select className={fieldClass} value={customerJurisdiction} onChange={(event) => setCustomerJurisdiction(event.target.value)}><option value="">Select jurisdiction</option><option value="Mainland">Mainland</option><option value="Free zone">Free zone</option><option value="Designated zone">Designated zone</option></select></label>
                  <label className="block"><span className="text-xs font-medium">Country code</span><input className={fieldClass} maxLength={2} value={customerCountryCode} onChange={(event) => setCustomerCountryCode(event.target.value.toUpperCase())} placeholder="AE" /></label>
                  <label className="block"><span className="text-xs font-medium">Street and building</span><input className={fieldClass} value={customerStreetBuilding} onChange={(event) => setCustomerStreetBuilding(event.target.value)} /></label>
                  <label className="block"><span className="text-xs font-medium">State or province</span><input className={fieldClass} value={customerStateProvince} onChange={(event) => setCustomerStateProvince(event.target.value)} /></label>
                  <label className="block"><span className="text-xs font-medium">Legal registration type</span><select className={fieldClass} value={customerLegalRegistrationType} onChange={(event) => setCustomerLegalRegistrationType(event.target.value)}><option value="">Select type</option><option value="Commercial or trade licence">Commercial or trade licence</option><option value="Emirates ID">Emirates ID</option><option value="Passport">Passport</option><option value="Cabinet decision">Cabinet decision</option></select></label>
                  <label className="block"><span className="text-xs font-medium">Legal registration number</span><input className={fieldClass} value={customerLegalRegistrationNumber} onChange={(event) => setCustomerLegalRegistrationNumber(event.target.value)} /></label>
                  <label className="block"><span className="text-xs font-medium">Issuing authority</span><input className={fieldClass} value={customerIssuingAuthority} onChange={(event) => setCustomerIssuingAuthority(event.target.value)} /></label>
                  <label className="block"><span className="text-xs font-medium">Passport country code</span><input className={fieldClass} maxLength={2} value={customerPassportCountryCode} onChange={(event) => setCustomerPassportCountryCode(event.target.value.toUpperCase())} /></label>
                  <label className="block"><span className="text-xs font-medium">E-invoicing TIN</span><input className={fieldClass} maxLength={10} value={customerEinvoicingTin} onChange={(event) => setCustomerEinvoicingTin(event.target.value)} /></label>
                  <label className="block md:col-span-2"><span className="text-xs font-medium">Note</span><textarea className={`${fieldClass} min-h-20 py-2`} value={customerNote} onChange={(event) => setCustomerNote(event.target.value)} /></label>
                  <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={customerActive} onChange={(event) => setCustomerActive(event.target.checked)} />Active</label>
                </div>
              </div>
              <div className="mt-5 flex justify-end gap-2"><button type="button" className="rounded-lg border px-4 py-2 text-sm" onClick={() => setCustomerForm(false)}>Cancel</button><button className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white" disabled={customerMutation.isPending}>{customerMutation.isPending && <LoaderCircle className="animate-spin" size={15} />}Save</button></div>
            </form>
          </div>
        )}

        {deliveryForm && (
          <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4">
            <form className="w-full max-w-2xl rounded-xl bg-white p-5" onSubmit={(event) => { event.preventDefault(); deliveryMutation.mutate() }}>
              <h2 className="text-lg font-semibold">New delivery</h2>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <label className="block"><span className="text-xs font-medium">Customer</span><select className={fieldClass} required disabled={Boolean(deliveryOrderId)} value={deliveryCustomerId} onChange={(event) => setDeliveryCustomerId(event.target.value)}><option value="">Select customer</option>{customersQuery.data?.items.map((customer) => <option key={customer.id} value={customer.id}>{customer.name}</option>)}</select></label>
                <label className="block"><span className="text-xs font-medium">Location</span><select className={fieldClass} required disabled={Boolean(deliveryOrderId)} value={deliveryLocationId} onChange={(event) => setDeliveryLocationId(event.target.value)}><option value="">Select location</option>{locationsQuery.data?.map((location) => <option key={location.id} value={location.id}>{location.name}</option>)}</select></label>
                <label className="block"><span className="text-xs font-medium">Sales order</span><select className={fieldClass} required value={deliveryOrderId} onChange={(event) => {
                  const selectedOrder = ordersQuery.data?.items.find((order) => order.id === event.target.value)
                  setDeliveryOrderId(selectedOrder?.id ?? '')
                  setDeliveryCustomerId(selectedOrder?.customer_id ?? '')
                  setDeliveryLocationId(selectedOrder?.location_id ?? '')
                  setDeliveryLines([{ product_id: '', quantity: '1' }])
                }}><option value="">Select confirmed order</option>{ordersQuery.data?.items.filter((order) => order.status === 'confirmed' || order.status === 'partly_delivered').map((order) => <option key={order.id} value={order.id}>{order.number}</option>)}</select></label>
                <label className="block"><span className="text-xs font-medium">Delivery date</span><input className={fieldClass} type="date" required value={deliveryDate} onChange={(event) => setDeliveryDate(event.target.value)} /></label>
                <label className="block"><span className="text-xs font-medium">Time slot</span><input className={fieldClass} value={deliveryTimeSlot} onChange={(event) => setDeliveryTimeSlot(event.target.value)} /></label>
                <label className="block"><span className="text-xs font-medium">Driver or fitter</span><input className={fieldClass} value={deliveryDriver} onChange={(event) => setDeliveryDriver(event.target.value)} /></label>
                <label className="block md:col-span-2"><span className="text-xs font-medium">Delivery address</span><input className={fieldClass} value={deliveryAddress} onChange={(event) => setDeliveryAddress(event.target.value)} /></label>
                {deliveryLines.map((line, index) => (
                  <div key={index} className="grid grid-cols-[1fr_100px_auto] gap-2 md:col-span-2">
                    <select className={fieldClass} required disabled={!deliveryOrderId} value={line.product_id} onChange={(event) => setDeliveryLines((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, product_id: event.target.value } : item))}><option value="">Product</option>{deliveryProducts.map((product) => <option key={product.product_id} value={product.product_id}>{product.product_name}</option>)}</select>
                    <input className={fieldClass} type="number" min="0.0001" step="0.0001" required value={line.quantity} onChange={(event) => setDeliveryLines((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, quantity: event.target.value } : item))} />
                    <button type="button" className="rounded border px-2 text-rose-700" disabled={deliveryLines.length === 1} onClick={() => setDeliveryLines((current) => current.filter((_, itemIndex) => itemIndex !== index))}>Remove</button>
                  </div>
                ))}
                <button type="button" className="rounded border px-3 py-2 text-sm md:col-span-2" onClick={() => setDeliveryLines((current) => [...current, { product_id: '', quantity: '1' }])}>Add line</button>
              </div>
              <div className="mt-5 flex justify-end gap-2"><button type="button" className="rounded-lg border px-4 py-2 text-sm" onClick={() => setDeliveryForm(false)}>Cancel</button><button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white" disabled={deliveryMutation.isPending}>Save</button></div>
            </form>
          </div>
        )}

        {invoiceForm && (
          <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4">
            <form className="w-full max-w-2xl rounded-xl bg-white p-5" onSubmit={(event) => { event.preventDefault(); invoiceMutation.mutate() }}>
              <h2 className="text-lg font-semibold">New invoice</h2>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <label className="block"><span className="text-xs font-medium">Customer</span><select className={fieldClass} required value={invoiceCustomerId} onChange={(event) => setInvoiceCustomerId(event.target.value)}><option value="">Select customer</option>{customersQuery.data?.items.map((customer) => <option key={customer.id} value={customer.id}>{customer.name}</option>)}</select></label>
                <label className="block"><span className="text-xs font-medium">Location</span><select className={fieldClass} required value={invoiceLocationId} onChange={(event) => setInvoiceLocationId(event.target.value)}><option value="">Select location</option>{locationsQuery.data?.map((location) => <option key={location.id} value={location.id}>{location.name}</option>)}</select></label>
                <label className="block"><span className="text-xs font-medium">Sales order</span><select className={fieldClass} value={invoiceOrderId} onChange={(event) => setInvoiceOrderId(event.target.value)}><option value="">No source order</option>{ordersQuery.data?.items.map((order) => <option key={order.id} value={order.id}>{order.number}</option>)}</select></label>
                <label className="block"><span className="text-xs font-medium">Invoice type</span><select className={fieldClass} value={invoiceType} onChange={(event) => setInvoiceType(event.target.value as 'invoice' | 'advance_tax_invoice')}><option value="invoice">Invoice</option><option value="advance_tax_invoice">Advance tax invoice</option></select></label>
                <label className="block"><span className="text-xs font-medium">Invoice date</span><input className={fieldClass} type="date" required value={invoiceDate} onChange={(event) => setInvoiceDate(event.target.value)} /></label>
                <label className="block"><span className="text-xs font-medium">Due date</span><input className={fieldClass} type="date" value={invoiceDueDate} onChange={(event) => setInvoiceDueDate(event.target.value)} /></label>
                <fieldset className="md:col-span-2">
                  <legend className="text-xs font-medium">Deliveries</legend>
                  <div className="mt-1.5 max-h-28 space-y-2 overflow-y-auto rounded-lg border p-3">
                    {(deliveriesQuery.data?.items ?? []).filter((delivery) => delivery.customer_id === invoiceCustomerId).map((delivery) => (
                      <label key={delivery.id} className="flex items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          checked={invoiceDeliveryIds.includes(delivery.id)}
                          onChange={(event) => setInvoiceDeliveryIds((current) =>
                            event.target.checked
                              ? [...current, delivery.id]
                              : current.filter((deliveryId) => deliveryId !== delivery.id),
                          )}
                        />
                        {delivery.number ?? 'Draft delivery'} · {delivery.delivery_date} · {delivery.status}
                      </label>
                    ))}
                    {(deliveriesQuery.data?.items ?? []).filter((delivery) => delivery.customer_id === invoiceCustomerId).length === 0 && (
                      <p className="text-xs text-slate-500">No deliveries available for this customer.</p>
                    )}
                  </div>
                </fieldset>
                {invoiceLines.map((line, index) => (
                  <div key={index} className="grid grid-cols-[1fr_90px_110px_90px_auto] gap-2 md:col-span-2">
                    <select className={fieldClass} required value={line.product_id} onChange={(event) => setInvoiceLines((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, product_id: event.target.value } : item))}><option value="">Product</option>{productsQuery.data?.items.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}</select>
                    <input className={fieldClass} type="number" min="0.0001" step="0.0001" required value={line.quantity} onChange={(event) => setInvoiceLines((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, quantity: event.target.value } : item))} />
                    <input className={fieldClass} type="number" min="0" step="0.01" required value={line.unit_price} onChange={(event) => setInvoiceLines((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, unit_price: event.target.value } : item))} />
                    <input className={fieldClass} type="number" min="0" max="100" step="0.01" required value={line.discount_percent} onChange={(event) => setInvoiceLines((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, discount_percent: event.target.value } : item))} />
                    <button type="button" className="rounded border px-2 text-rose-700" disabled={invoiceLines.length === 1} onClick={() => setInvoiceLines((current) => current.filter((_, itemIndex) => itemIndex !== index))}>Remove</button>
                  </div>
                ))}
                <button type="button" className="rounded border px-3 py-2 text-sm md:col-span-2" onClick={() => setInvoiceLines((current) => [...current, { product_id: '', quantity: '1', unit_price: '0.00', discount_percent: '0' }])}>Add line</button>
                <label className="flex items-center gap-2 text-sm md:col-span-2"><input type="checkbox" checked={invoicePricesIncludeTax} onChange={(event) => setInvoicePricesIncludeTax(event.target.checked)} />Prices include tax</label>
              </div>
              <div className="mt-5 flex justify-end gap-2"><button type="button" className="rounded-lg border px-4 py-2 text-sm" onClick={() => setInvoiceForm(false)}>Cancel</button><button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white" disabled={invoiceMutation.isPending}>Save</button></div>
            </form>
          </div>
        )}

        {(quoteForm || editingQuote) && (
          <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4">
            <form className="w-full max-w-2xl rounded-xl bg-white p-5" onSubmit={(event) => { event.preventDefault(); quoteMutation.mutate() }}>
              <h2 className="text-lg font-semibold">{editingQuote ? `Edit ${editingQuote.number}` : 'New quotation'}</h2>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <label className="block"><span className="text-xs font-medium">Customer</span><select className={fieldClass} required value={quoteCustomerId} onChange={(event) => setQuoteCustomerId(event.target.value)}><option value="">Select customer</option>{customersQuery.data?.items.map((customer) => <option key={customer.id} value={customer.id}>{customer.name}</option>)}</select></label>
                <label className="block"><span className="text-xs font-medium">Selling location</span><select className={fieldClass} required value={quoteLocationId} onChange={(event) => setQuoteLocationId(event.target.value)}><option value="">Select location</option>{locationsQuery.data?.map((location) => <option key={location.id} value={location.id}>{location.name}</option>)}</select></label>
                <label className="block"><span className="text-xs font-medium">Quotation date</span><input className={fieldClass} type="date" required value={quoteDate} onChange={(event) => setQuoteDate(event.target.value)} /></label>
                <label className="block"><span className="text-xs font-medium">Valid until</span><input className={fieldClass} type="date" value={quoteValidUntil} onChange={(event) => setQuoteValidUntil(event.target.value)} /></label>
                <label className="block"><span className="text-xs font-medium">Sales channel</span><select className={fieldClass} value={quoteSalesChannel} onChange={(event) => setQuoteSalesChannel(event.target.value as 'business' | 'store' | 'online')}><option value="business">Business customers</option><option value="store">Store</option><option value="online">Online</option></select></label>
                <label className="block"><span className="text-xs font-medium">Customer's order number</span><input className={fieldClass} value={quoteCustomerReference} onChange={(event) => setQuoteCustomerReference(event.target.value)} /></label>
                <label className="block"><span className="text-xs font-medium">How did you hear about us?</span><select className={fieldClass} value={quoteAcquisitionSource} onChange={(event) => setQuoteAcquisitionSource(event.target.value)}><option value="not_asked">Not asked</option><option value="instagram">Instagram</option><option value="facebook">Facebook</option><option value="tiktok">TikTok</option><option value="snapchat">Snapchat</option><option value="x">X</option><option value="linkedin">LinkedIn</option><option value="google">Google</option><option value="whatsapp">WhatsApp</option><option value="email">Email</option><option value="sms">SMS</option><option value="walked_in">Walked in</option><option value="friend_or_referral">Friend or referral</option><option value="other">Other</option></select></label>
                <label className="block"><span className="text-xs font-medium">Campaign code</span><input className={fieldClass} value={quoteCampaignCode} onChange={(event) => setQuoteCampaignCode(event.target.value)} /></label>
                <label className="block md:col-span-2"><span className="text-xs font-medium">Note</span><textarea className={`${fieldClass} min-h-20 py-2`} value={quoteNote} onChange={(event) => setQuoteNote(event.target.value)} /></label>
                {quoteLines.map((line, index) => (
                  <div key={index} className="grid grid-cols-[1fr_90px_110px_90px_auto] gap-2 md:col-span-2">
                    <select className={fieldClass} required value={line.product_id} onChange={(event) => setQuoteLines((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, product_id: event.target.value } : item))}><option value="">Product</option>{productsQuery.data?.items.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}</select>
                    <input className={fieldClass} type="number" min="0.0001" step="0.0001" required value={line.quantity} onChange={(event) => setQuoteLines((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, quantity: event.target.value } : item))} />
                    <input className={fieldClass} type="number" min="0" step="0.01" required value={line.unit_price} onChange={(event) => setQuoteLines((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, unit_price: event.target.value } : item))} />
                    <input className={fieldClass} type="number" min="0" max="100" step="0.01" required value={line.discount_percent} onChange={(event) => setQuoteLines((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, discount_percent: event.target.value } : item))} />
                    <button type="button" className="rounded border px-2 text-rose-700" disabled={quoteLines.length === 1} onClick={() => setQuoteLines((current) => current.filter((_, itemIndex) => itemIndex !== index))}>Remove</button>
                  </div>
                ))}
                <button type="button" className="rounded border px-3 py-2 text-sm md:col-span-2" onClick={() => setQuoteLines((current) => [...current, { product_id: '', quantity: '1', unit_price: '0.00', discount_percent: '0' }])}>Add line</button>
                <label className="flex items-center gap-2 text-sm md:col-span-2"><input type="checkbox" checked={quotePricesIncludeTax} onChange={(event) => setQuotePricesIncludeTax(event.target.checked)} />Prices include tax</label>
              </div>
              <div className="mt-5 flex justify-end gap-2"><button type="button" className="rounded-lg border px-4 py-2 text-sm" onClick={() => { setQuoteForm(false); setEditingQuote(null) }}>Cancel</button><button className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white" disabled={quoteMutation.isPending}>{quoteMutation.isPending && <LoaderCircle className="animate-spin" size={15} />}Save</button></div>
            </form>
          </div>
        )}

        {(orderForm || editingOrder) && (
          <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4">
            <form className="w-full max-w-2xl rounded-xl bg-white p-5" onSubmit={(event) => { event.preventDefault(); orderMutation.mutate() }}>
              <h2 className="text-lg font-semibold">{editingOrder ? `Edit ${editingOrder.number}` : 'New sales order'}</h2>
              {editingOrder && editingOrder.status !== 'draft' ? (
                <p className="mt-4 rounded-lg border p-4 text-sm">Status: {editingOrder.status.replaceAll('_', ' ')}. Only draft sales orders can be edited.</p>
              ) : (
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  <label className="block"><span className="text-xs font-medium">Customer</span><select className={fieldClass} required value={orderCustomerId} onChange={(event) => setOrderCustomerId(event.target.value)}><option value="">Select customer</option>{customersQuery.data?.items.map((customer) => <option key={customer.id} value={customer.id}>{customer.name}</option>)}</select></label>
                  <label className="block"><span className="text-xs font-medium">Selling location</span><select className={fieldClass} required value={orderLocationId} onChange={(event) => setOrderLocationId(event.target.value)}><option value="">Select location</option>{locationsQuery.data?.map((location) => <option key={location.id} value={location.id}>{location.name}</option>)}</select></label>
                  <label className="block"><span className="text-xs font-medium">Order date</span><input className={fieldClass} type="date" required value={orderDate} onChange={(event) => setOrderDate(event.target.value)} /></label>
                  <label className="block"><span className="text-xs font-medium">Delivery wanted by</span><input className={fieldClass} type="date" value={orderDeliveryWantedBy} onChange={(event) => setOrderDeliveryWantedBy(event.target.value)} /></label>
                  <label className="block"><span className="text-xs font-medium">Sales channel</span><select className={fieldClass} value={orderSalesChannel} onChange={(event) => setOrderSalesChannel(event.target.value as 'business' | 'store' | 'online')}><option value="business">Business customers</option><option value="store">Store</option><option value="online">Online</option></select></label>
                  <label className="block"><span className="text-xs font-medium">Customer's order number</span><input className={fieldClass} value={orderCustomerReference} onChange={(event) => setOrderCustomerReference(event.target.value)} /></label>
                  <label className="block"><span className="text-xs font-medium">How did you hear about us?</span><select className={fieldClass} value={orderAcquisitionSource} onChange={(event) => setOrderAcquisitionSource(event.target.value)}><option value="not_asked">Not asked</option><option value="instagram">Instagram</option><option value="facebook">Facebook</option><option value="tiktok">TikTok</option><option value="snapchat">Snapchat</option><option value="x">X</option><option value="linkedin">LinkedIn</option><option value="google">Google</option><option value="whatsapp">WhatsApp</option><option value="email">Email</option><option value="sms">SMS</option><option value="walked_in">Walked in</option><option value="friend_or_referral">Friend or referral</option><option value="other">Other</option></select></label>
                  <label className="block"><span className="text-xs font-medium">Campaign code</span><input className={fieldClass} value={orderCampaignCode} onChange={(event) => setOrderCampaignCode(event.target.value)} /></label>
                  <label className="block md:col-span-2"><span className="text-xs font-medium">Note</span><textarea className={`${fieldClass} min-h-20 py-2`} value={orderNote} onChange={(event) => setOrderNote(event.target.value)} /></label>
                  {orderLines.map((line, index) => (
                    <div key={index} className="grid grid-cols-[1fr_90px_110px_90px_auto] gap-2 md:col-span-2">
                      <select className={fieldClass} required value={line.product_id} onChange={(event) => setOrderLines((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, product_id: event.target.value } : item))}><option value="">Product</option>{productsQuery.data?.items.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}</select>
                      <input className={fieldClass} type="number" min="0.0001" step="0.0001" required value={line.quantity} onChange={(event) => setOrderLines((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, quantity: event.target.value } : item))} />
                      <input className={fieldClass} type="number" min="0" step="0.01" required value={line.unit_price} onChange={(event) => setOrderLines((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, unit_price: event.target.value } : item))} />
                      <input className={fieldClass} type="number" min="0" max="100" step="0.01" required value={line.discount_percent} onChange={(event) => setOrderLines((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, discount_percent: event.target.value } : item))} />
                      <button type="button" className="rounded border px-2 text-rose-700" disabled={orderLines.length === 1} onClick={() => setOrderLines((current) => current.filter((_, itemIndex) => itemIndex !== index))}>Remove</button>
                    </div>
                  ))}
                  <button type="button" className="rounded border px-3 py-2 text-sm md:col-span-2" onClick={() => setOrderLines((current) => [...current, { product_id: '', quantity: '1', unit_price: '0.00', discount_percent: '0' }])}>Add line</button>
                  <label className="flex items-center gap-2 text-sm md:col-span-2"><input type="checkbox" checked={orderPricesIncludeTax} onChange={(event) => setOrderPricesIncludeTax(event.target.checked)} />Prices include tax</label>
                </div>
              )}
              <div className="mt-5 flex justify-end gap-2"><button type="button" className="rounded-lg border px-4 py-2 text-sm" onClick={() => { setOrderForm(false); setEditingOrder(null) }}>Cancel</button>{(!editingOrder || editingOrder.status === 'draft') && <button className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white" disabled={orderMutation.isPending}>{orderMutation.isPending && <LoaderCircle className="animate-spin" size={15} />}Save</button>}</div>
            </form>
          </div>
        )}
      </section>
    </main>
  )
}
