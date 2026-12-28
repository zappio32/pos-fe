import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { LoaderCircle, Plus } from 'lucide-react'
import { useState } from 'react'
import {
  convertSalesQuotation,
  createCustomer,
  createSalesOrder,
  createSalesQuotation,
  getCustomers,
  getManagedLocations,
  getProducts,
  getSalesOrders,
  getSalesQuotations,
  setSalesOrderStatus,
  setSalesQuotationStatus,
  updateCustomer,
  updateSalesOrder,
  updateSalesQuotation,
  type Customer,
  type SalesOrder,
  type SalesQuotation,
} from '../api/business'
import { getApiErrorMessage } from '../api/errors'
import { useAuth } from '../auth/AuthContext'

type Tab = 'customers' | 'quotations' | 'orders'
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
  const [tab, setTab] = useState<Tab>('customers')
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')

  const [customerForm, setCustomerForm] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [customerType, setCustomerType] = useState<'business' | 'individual'>('business')

  const [quoteForm, setQuoteForm] = useState(false)
  const [editingQuote, setEditingQuote] = useState<SalesQuotation | null>(null)
  const [quoteCustomerId, setQuoteCustomerId] = useState('')
  const [quoteLocationId, setQuoteLocationId] = useState('')
  const [quoteDate, setQuoteDate] = useState(() => localToday())
  const [quoteValidUntil, setQuoteValidUntil] = useState('')
  const [quoteLines, setQuoteLines] = useState<SalesLineDraft[]>([
    { product_id: '', quantity: '1', unit_price: '0.00', discount_percent: '0' },
  ])
  const [quotePricesIncludeTax, setQuotePricesIncludeTax] = useState(true)

  const [orderForm, setOrderForm] = useState(false)
  const [editingOrder, setEditingOrder] = useState<SalesOrder | null>(null)
  const [orderCustomerId, setOrderCustomerId] = useState('')
  const [orderLocationId, setOrderLocationId] = useState('')
  const [orderDate, setOrderDate] = useState(() => localToday())
  const [orderLines, setOrderLines] = useState<SalesLineDraft[]>([
    { product_id: '', quantity: '1', unit_price: '0.00', discount_percent: '0' },
  ])
  const [orderPricesIncludeTax, setOrderPricesIncludeTax] = useState(true)

  const customersQuery = useQuery({
    queryKey: ['sales', 'customers', search],
    queryFn: () => getCustomers(search),
  })
  const quotationsQuery = useQuery({
    queryKey: ['sales', 'quotations', search],
    queryFn: () => getSalesQuotations(search),
  })
  const ordersQuery = useQuery({
    queryKey: ['sales', 'orders', search],
    queryFn: () => getSalesOrders(search),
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
            customer_type: customerType,
            phone: customerPhone || null,
            email: customerEmail || null,
          })
        : createCustomer({
            name: customerName,
            customer_type: customerType,
            phone: customerPhone || null,
            email: customerEmail || null,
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
            prices_include_tax: quotePricesIncludeTax,
            items: quoteLines,
          })
        : createSalesQuotation({
            customer_id: quoteCustomerId,
            location_id: quoteLocationId,
            quotation_date: quoteDate,
            valid_until: quoteValidUntil || null,
            sales_channel: 'business',
            acquisition_source: 'not_asked',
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
            prices_include_tax: orderPricesIncludeTax,
            items: orderLines,
          })
        : createSalesOrder({
            customer_id: orderCustomerId,
            location_id: orderLocationId,
            order_date: orderDate,
            sales_channel: 'business',
            acquisition_source: 'not_asked',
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
                if (tab === 'customers') setCustomerForm(true)
                if (tab === 'quotations') setQuoteForm(true)
                if (tab === 'orders') setOrderForm(true)
              }}
            >
              <Plus size={16} />Add {tab === 'customers' ? 'customer' : tab === 'quotations' ? 'quotation' : 'sales order'}
            </button>
          )}
        </div>

        <div className="mt-5 flex gap-2 border-b border-slate-200">
          {(['customers', 'quotations', 'orders'] as Tab[]).map((item) => (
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
                      <td className="px-3 py-3 font-medium">{customer.name}</td>
                      <td className="px-3 py-3">{customer.code}</td>
                      <td className="px-3 py-3">{customer.phone ?? '—'}</td>
                      <td className="px-3 py-3">{customer.currency}</td>
                      <td className="px-3 py-3">{customer.active ? 'Active' : 'Inactive'}</td>
                      <td className="px-3 py-3">{canManage && <button className="rounded border px-2 py-1" type="button" onClick={() => { setEditingCustomer(customer); setCustomerName(customer.name); setCustomerEmail(customer.email ?? ''); setCustomerPhone(customer.phone ?? ''); setCustomerType(customer.customer_type); setCustomerForm(true) }}>Edit</button>}</td>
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
                          {canApprove && quotation.status === 'accepted' && <button className="rounded border px-2 py-1" type="button" onClick={() => convertMutation.mutate(quotation.id)}>Convert to order</button>}
                          {canManage && quotation.status === 'draft' && <button className="rounded border px-2 py-1" type="button" onClick={() => { setEditingQuote(quotation); setQuoteCustomerId(quotation.customer_id); setQuoteLocationId(quotation.location_id); setQuoteDate(quotation.quotation_date); setQuoteValidUntil(quotation.valid_until ?? ''); setQuotePricesIncludeTax(quotation.prices_include_tax); setQuoteLines(quotation.lines.length ? quotation.lines.map((line) => ({ product_id: line.product_id, quantity: line.quantity, unit_price: line.unit_price, discount_percent: line.discount_percent })) : [{ product_id: '', quantity: '1', unit_price: '0.00', discount_percent: '0' }]); setQuoteForm(true) }}>Edit</button>}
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
                          {canManage && order.status === 'draft' && <button className="rounded border px-2 py-1" type="button" onClick={() => { setEditingOrder(order); setOrderCustomerId(order.customer_id); setOrderLocationId(order.location_id); setOrderDate(order.order_date); setOrderPricesIncludeTax(order.prices_include_tax); setOrderLines(order.lines.length ? order.lines.map((line) => ({ product_id: line.product_id, quantity: line.quantity, unit_price: line.unit_price, discount_percent: line.discount_percent })) : [{ product_id: '', quantity: '1', unit_price: '0.00', discount_percent: '0' }]); setOrderForm(true) }}>Edit</button>}
                          {canApprove && ['draft', 'waiting_for_approval', 'confirmed'].includes(order.status) && <button className="rounded border border-rose-300 px-2 py-1 text-rose-700" type="button" onClick={() => orderStatusMutation.mutate({ id: order.id, status: 'cancelled' })}>Cancel</button>}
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

        {customerForm && (
          <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4">
            <form className="w-full max-w-md rounded-xl bg-white p-5" onSubmit={(event) => { event.preventDefault(); customerMutation.mutate() }}>
              <h2 className="text-lg font-semibold">{editingCustomer ? 'Edit customer' : 'Add customer'}</h2>
              <label className="mt-4 block"><span className="text-xs font-medium">Name</span><input className={fieldClass} required value={customerName} onChange={(event) => setCustomerName(event.target.value)} /></label>
              <label className="mt-3 block"><span className="text-xs font-medium">Type</span><select className={fieldClass} value={customerType} onChange={(event) => setCustomerType(event.target.value as 'business' | 'individual')}><option value="business">Business</option><option value="individual">Individual</option></select></label>
              <label className="mt-3 block"><span className="text-xs font-medium">Phone</span><input className={fieldClass} value={customerPhone} onChange={(event) => setCustomerPhone(event.target.value)} /></label>
              <label className="mt-3 block"><span className="text-xs font-medium">Email</span><input className={fieldClass} type="email" value={customerEmail} onChange={(event) => setCustomerEmail(event.target.value)} /></label>
              <div className="mt-5 flex justify-end gap-2"><button type="button" className="rounded-lg border px-4 py-2 text-sm" onClick={() => setCustomerForm(false)}>Cancel</button><button className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white" disabled={customerMutation.isPending}>{customerMutation.isPending && <LoaderCircle className="animate-spin" size={15} />}Save</button></div>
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
                {quoteLines.map((line, index) => (
                  <div key={index} className="grid grid-cols-[1fr_90px_110px_90px] gap-2 md:col-span-2">
                    <select className={fieldClass} required value={line.product_id} onChange={(event) => setQuoteLines((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, product_id: event.target.value } : item))}><option value="">Product</option>{productsQuery.data?.items.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}</select>
                    <input className={fieldClass} type="number" min="0.0001" step="0.0001" required value={line.quantity} onChange={(event) => setQuoteLines((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, quantity: event.target.value } : item))} />
                    <input className={fieldClass} type="number" min="0" step="0.01" required value={line.unit_price} onChange={(event) => setQuoteLines((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, unit_price: event.target.value } : item))} />
                    <input className={fieldClass} type="number" min="0" max="100" step="0.01" required value={line.discount_percent} onChange={(event) => setQuoteLines((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, discount_percent: event.target.value } : item))} />
                  </div>
                ))}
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
                  {orderLines.map((line, index) => (
                    <div key={index} className="grid grid-cols-[1fr_90px_110px_90px] gap-2 md:col-span-2">
                      <select className={fieldClass} required value={line.product_id} onChange={(event) => setOrderLines((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, product_id: event.target.value } : item))}><option value="">Product</option>{productsQuery.data?.items.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}</select>
                      <input className={fieldClass} type="number" min="0.0001" step="0.0001" required value={line.quantity} onChange={(event) => setOrderLines((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, quantity: event.target.value } : item))} />
                      <input className={fieldClass} type="number" min="0" step="0.01" required value={line.unit_price} onChange={(event) => setOrderLines((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, unit_price: event.target.value } : item))} />
                      <input className={fieldClass} type="number" min="0" max="100" step="0.01" required value={line.discount_percent} onChange={(event) => setOrderLines((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, discount_percent: event.target.value } : item))} />
                    </div>
                  ))}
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
