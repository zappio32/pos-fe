import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { LoaderCircle, Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import {
  cancelPurchaseOrder,
  createPurchaseOrder,
  createSupplier,
  getManagedLocations,
  getPurchaseOrders,
  getSuppliers,
  getProducts,
  setPurchaseOrderStatus,
  updatePurchaseOrder,
  updateSupplier,
  type PurchaseOrderStatus,
  type PurchaseOrder,
  type Supplier,
} from '../api/business'
import { getApiErrorMessage } from '../api/errors'
import { useAuth } from '../auth/AuthContext'

type Tab = 'suppliers' | 'orders'
const fieldClass =
  'mt-1.5 min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100'

function localToday(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export default function PurchasingPage() {
  const queryClient = useQueryClient()
  const { session } = useAuth()
  const canManageSuppliers = session?.permissions.includes('suppliers.manage') ?? false
  const canManagePurchases = session?.permissions.includes('purchases.create') ?? false
  const canApprove = session?.permissions.includes('purchases.approve') ?? false
  const canCancel = session?.permissions.includes('purchases.cancel') ?? false
  const [tab, setTab] = useState<Tab>('suppliers')
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [supplierForm, setSupplierForm] = useState(false)
  const [supplierName, setSupplierName] = useState('')
  const [supplierEmail, setSupplierEmail] = useState('')
  const [supplierPhone, setSupplierPhone] = useState('')
  const [supplierCurrency, setSupplierCurrency] = useState<'AED' | 'SAR' | 'USD'>('AED')
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null)
  const [orderForm, setOrderForm] = useState(false)
  const [editingOrder, setEditingOrder] = useState<PurchaseOrder | null>(null)
  const [supplierId, setSupplierId] = useState('')
  const [locationId, setLocationId] = useState('')
  const [orderDate, setOrderDate] = useState('')
  const [productId, setProductId] = useState('')
  const [quantity, setQuantity] = useState('1')
  const [unitPrice, setUnitPrice] = useState('0.00')
  const [discount, setDiscount] = useState('0')
  const [pricesIncludeTax, setPricesIncludeTax] = useState(true)

  const suppliersQuery = useQuery({
    queryKey: ['purchasing', 'suppliers', search],
    queryFn: () => getSuppliers(search),
  })
  const ordersQuery = useQuery({
    queryKey: ['purchasing', 'orders', search],
    queryFn: () => getPurchaseOrders(search),
  })
  const locationsQuery = useQuery({
    queryKey: ['business', 'locations', 'all'],
    queryFn: getManagedLocations,
  })
  const productsQuery = useQuery({
    queryKey: ['catalogue', 'products', ''],
    queryFn: () => getProducts(),
  })

  const supplierMutation = useMutation({
    mutationFn: () =>
      editingSupplier
        ? updateSupplier(editingSupplier.id, {
            name: supplierName,
            email: supplierEmail || null,
            phone: supplierPhone || null,
            currency: supplierCurrency,
          })
        : createSupplier({
            name: supplierName,
            email: supplierEmail || null,
            phone: supplierPhone || null,
            currency: supplierCurrency,
            payment_terms_days: 30,
          }),
    onSuccess: async () => {
      setSupplierForm(false)
      setEditingSupplier(null)
      setSupplierName('')
      setSupplierEmail('')
      setSupplierPhone('')
      setError('')
      await queryClient.invalidateQueries({ queryKey: ['purchasing', 'suppliers'] })
    },
    onError: (cause) => setError(getApiErrorMessage(cause, 'Could not save supplier')),
  })

  const orderMutation = useMutation({
    mutationFn: () =>
      createPurchaseOrder({
        supplier_id: supplierId,
        location_id: locationId,
        order_date: orderDate,
        prices_include_tax: pricesIncludeTax,
        items: [{
          product_id: productId,
          quantity,
          unit_price: unitPrice,
          discount_percent: discount,
        }],
      }),
    onSuccess: async () => {
      setOrderForm(false)
      setError('')
      await queryClient.invalidateQueries({ queryKey: ['purchasing', 'orders'] })
    },
    onError: (cause) => setError(getApiErrorMessage(cause, 'Could not save purchase order')),
  })

  const orderUpdateMutation = useMutation({
    mutationFn: () => {
      if (!editingOrder) throw new Error('No purchase order selected')
      return updatePurchaseOrder(editingOrder.id, {
        supplier_id: supplierId,
        location_id: locationId,
        order_date: orderDate,
        prices_include_tax: pricesIncludeTax,
        items: [{
          product_id: productId,
          quantity,
          unit_price: unitPrice,
          discount_percent: discount,
        }],
      })
    },
    onSuccess: async () => {
      setEditingOrder(null)
      setError('')
      await queryClient.invalidateQueries({ queryKey: ['purchasing', 'orders'] })
    },
    onError: (cause) => setError(getApiErrorMessage(cause, 'Could not update purchase order')),
  })

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: PurchaseOrderStatus }) =>
      setPurchaseOrderStatus(id, status),
    onSuccess: async () => {
      setError('')
      await queryClient.invalidateQueries({ queryKey: ['purchasing', 'orders'] })
    },
    onError: (cause) => setError(getApiErrorMessage(cause, 'Could not change status')),
  })

  const cancelMutation = useMutation({
    mutationFn: cancelPurchaseOrder,
    onSuccess: async () => {
      setError('')
      await queryClient.invalidateQueries({ queryKey: ['purchasing', 'orders'] })
    },
    onError: (cause) => setError(getApiErrorMessage(cause, 'Could not cancel purchase order')),
  })

  const totals = useMemo(() => {
    const quantityValue = Number(quantity)
    const unitPriceValue = Number(unitPrice)
    const discountValue = Number(discount)
    if (!Number.isFinite(quantityValue) || !Number.isFinite(unitPriceValue) || !Number.isFinite(discountValue)) {
      return { subtotal: '0.00', discount: '0.00', vat: '0.00', total: '0.00' }
    }
    const gross = quantityValue * unitPriceValue
    const discountAmount = gross * discountValue / 100
    const taxable = gross - discountAmount
    const product = productsQuery.data?.items.find((item) => item.id === productId)
    const rate = product?.vat_code === 'SR' || product?.vat_code === 'RC' ? 0.05 : 0
    const vat = rate === 0 ? 0 : pricesIncludeTax ? taxable - taxable / 1.05 : taxable * rate
    const total = pricesIncludeTax ? taxable : taxable + vat
    return {
      subtotal: taxable.toFixed(2),
      discount: discountAmount.toFixed(2),
      vat: vat.toFixed(2),
      total: total.toFixed(2),
    }
  }, [discount, pricesIncludeTax, productId, productsQuery.data, quantity, unitPrice])

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8">
      <section className="mx-auto max-w-6xl rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">Purchasing</p>
            <h1 className="text-2xl font-semibold text-slate-900">Suppliers and purchase orders</h1>
          </div>
          {((tab === 'suppliers' && canManageSuppliers) || (tab === 'orders' && canManagePurchases)) && (
            <button
              className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white"
              onClick={() => {
                if (tab === 'suppliers') {
                  setEditingSupplier(null)
                  setSupplierName('')
                  setSupplierEmail('')
                  setSupplierPhone('')
                  setSupplierCurrency('AED')
                  setSupplierForm(true)
                } else {
                  setOrderDate(localToday())
                  setOrderForm(true)
                }
              }}
              type="button"
            >
              <Plus size={16} />
              Add {tab === 'suppliers' ? 'supplier' : 'purchase order'}
            </button>
          )}
        </div>

        <div className="mt-5 flex gap-2 border-b border-slate-200">
          {(['suppliers', 'orders'] as Tab[]).map((item) => (
            <button
              key={item}
              className={`px-3 py-2 text-sm font-medium capitalize ${tab === item ? 'border-b-2 border-indigo-600 text-indigo-700' : 'text-slate-500'}`}
              onClick={() => setTab(item)}
              type="button"
            >
              {item}
            </button>
          ))}
        </div>

        {error && <p className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
        <input
          className={`${fieldClass} mt-5 max-w-sm`}
          placeholder="Search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        {tab === 'suppliers' && (
          <div className="mt-4 overflow-x-auto">
            {suppliersQuery.isPending ? <p className="p-8 text-center text-sm text-slate-500">Loading suppliers…</p> : (
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr><th className="px-3 py-2">Name</th><th className="px-3 py-2">Code</th><th className="px-3 py-2">Phone</th><th className="px-3 py-2">Currency</th><th className="px-3 py-2">Status</th><th className="px-3 py-2">Actions</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(suppliersQuery.data?.items ?? []).map((supplier: Supplier) => (
                    <tr key={supplier.id}>
                      <td className="px-3 py-3 font-medium text-slate-900">{supplier.name}</td>
                      <td className="px-3 py-3">{supplier.code}</td>
                      <td className="px-3 py-3">{supplier.phone ?? '—'}</td>
                      <td className="px-3 py-3">{supplier.currency}</td>
                      <td className="px-3 py-3">{supplier.active ? 'Active' : 'Inactive'}</td>
                      {canManageSuppliers && (
                        <td className="px-3 py-3">
                          <button
                            className="rounded border px-2 py-1 text-sm"
                            type="button"
                            onClick={() => {
                              setEditingSupplier(supplier)
                              setSupplierName(supplier.name)
                              setSupplierEmail(supplier.email ?? '')
                              setSupplierPhone(supplier.phone ?? '')
                              setSupplierCurrency(supplier.currency)
                              setSupplierForm(true)
                            }}
                          >
                            Edit
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {(suppliersQuery.data?.items.length ?? 0) === 0 && !suppliersQuery.isPending && <p className="mt-4 text-sm text-slate-500">No suppliers yet.</p>}
          </div>
        )}

        {tab === 'orders' && (
          <div className="mt-4 overflow-x-auto">
            {ordersQuery.isPending ? <p className="p-8 text-center text-sm text-slate-500">Loading purchase orders…</p> : (
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr><th className="px-3 py-2">Number</th><th className="px-3 py-2">Date</th><th className="px-3 py-2">Total</th><th className="px-3 py-2">Status</th><th className="px-3 py-2">Actions</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(ordersQuery.data?.items ?? []).map((order) => (
                    <tr key={order.id}>
                      <td className="px-3 py-3">
                        <button
                          className="font-medium text-indigo-700 hover:underline"
                          type="button"
                          onClick={() => {
                            const firstLine = order.items[0]
                            setEditingOrder(order)
                            setSupplierId(order.supplier_id)
                            setLocationId(order.location_id)
                            setOrderDate(order.order_date)
                            setPricesIncludeTax(order.prices_include_tax)
                            setProductId(firstLine?.product_id ?? '')
                            setQuantity(firstLine?.quantity ?? '1')
                            setUnitPrice(firstLine?.unit_price ?? '0.00')
                            setDiscount(firstLine?.discount_percent ?? '0')
                          }}
                        >
                          {order.number}
                        </button>
                      </td>
                      <td className="px-3 py-3">{order.order_date}</td>
                      <td className="px-3 py-3">{order.grand_total}</td>
                      <td className="px-3 py-3">{order.status.replaceAll('_', ' ')}</td>
                      <td className="px-3 py-3">
                        <div className="flex gap-2">
                          {canApprove && order.status === 'draft' && <button className="rounded border px-2 py-1" onClick={() => statusMutation.mutate({ id: order.id, status: 'waiting_for_approval' })}>Submit</button>}
                          {canApprove && order.status === 'waiting_for_approval' && <button className="rounded border px-2 py-1" onClick={() => statusMutation.mutate({ id: order.id, status: 'approved' })}>Approve</button>}
                          {canApprove && order.status === 'approved' && <button className="rounded border px-2 py-1" onClick={() => statusMutation.mutate({ id: order.id, status: 'sent' })}>Send</button>}
                          {canCancel && !['closed', 'cancelled'].includes(order.status) && <button className="rounded border border-rose-300 px-2 py-1 text-rose-700" onClick={() => cancelMutation.mutate(order.id)}>Cancel</button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {(ordersQuery.data?.items.length ?? 0) === 0 && !ordersQuery.isPending && <p className="mt-4 text-sm text-slate-500">No purchase orders yet.</p>}
          </div>
        )}

        {supplierForm && (
          <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4">
            <form className="w-full max-w-md rounded-xl bg-white p-5" onSubmit={(event) => { event.preventDefault(); supplierMutation.mutate() }}>
              <h2 className="text-lg font-semibold">{editingSupplier ? 'Edit supplier' : 'Add supplier'}</h2>
              <label className="mt-4 block"><span className="text-xs font-medium">Name</span><input className={fieldClass} value={supplierName} onChange={(event) => setSupplierName(event.target.value)} /></label>
              <label className="mt-3 block"><span className="text-xs font-medium">Phone</span><input className={fieldClass} value={supplierPhone} onChange={(event) => setSupplierPhone(event.target.value)} /></label>
              <label className="mt-3 block"><span className="text-xs font-medium">Email</span><input className={fieldClass} type="email" value={supplierEmail} onChange={(event) => setSupplierEmail(event.target.value)} /></label>
              <label className="mt-3 block"><span className="text-xs font-medium">Currency</span><select className={fieldClass} value={supplierCurrency} onChange={(event) => setSupplierCurrency(event.target.value as 'AED' | 'SAR' | 'USD')}><option>AED</option><option>SAR</option><option>USD</option></select></label>
              <div className="mt-5 flex justify-end gap-2"><button type="button" className="rounded-lg border px-4 py-2 text-sm" onClick={() => setSupplierForm(false)}>Cancel</button><button className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white" disabled={supplierMutation.isPending}>{supplierMutation.isPending && <LoaderCircle className="animate-spin" size={15} />}Save</button></div>
            </form>
          </div>
        )}

        {orderForm && (
          <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4">
            <form className="w-full max-w-2xl rounded-xl bg-white p-5" onSubmit={(event) => { event.preventDefault(); orderMutation.mutate() }}>
              <h2 className="text-lg font-semibold">New purchase order</h2>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <label className="block"><span className="text-xs font-medium">Supplier</span><select className={fieldClass} value={supplierId} onChange={(event) => setSupplierId(event.target.value)}><option value="">Select supplier</option>{suppliersQuery.data?.items.map((supplier) => <option key={supplier.id} value={supplier.id}>{supplier.name}</option>)}</select></label>
                <label className="block"><span className="text-xs font-medium">Deliver to</span><select className={fieldClass} value={locationId} onChange={(event) => setLocationId(event.target.value)}><option value="">Select location</option>{locationsQuery.data?.map((location) => <option key={location.id} value={location.id}>{location.name}</option>)}</select></label>
                <label className="block"><span className="text-xs font-medium">Order date</span><input className={fieldClass} type="date" value={orderDate} onChange={(event) => setOrderDate(event.target.value)} /></label>
                <label className="block"><span className="text-xs font-medium">Product</span><select className={fieldClass} value={productId} onChange={(event) => setProductId(event.target.value)}><option value="">Select product</option>{productsQuery.data?.items.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}</select></label>
                <label className="block"><span className="text-xs font-medium">Quantity</span><input className={fieldClass} type="number" min="0.0001" step="0.0001" value={quantity} onChange={(event) => setQuantity(event.target.value)} /></label>
                <label className="block"><span className="text-xs font-medium">Unit price</span><input className={fieldClass} type="number" min="0" step="0.01" value={unitPrice} onChange={(event) => setUnitPrice(event.target.value)} /></label>
                <label className="block"><span className="text-xs font-medium">Discount %</span><input className={fieldClass} type="number" min="0" max="100" step="0.01" value={discount} onChange={(event) => setDiscount(event.target.value)} /></label>
                <label className="flex items-center gap-2 pt-7 text-sm"><input type="checkbox" checked={pricesIncludeTax} onChange={(event) => setPricesIncludeTax(event.target.checked)} />Prices include tax</label>
              </div>
              <div className="mt-4 grid gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm sm:grid-cols-4">
                <div><span className="block text-xs text-slate-500">Subtotal</span><strong>{totals.subtotal}</strong></div>
                <div><span className="block text-xs text-slate-500">Discount</span><strong>{totals.discount}</strong></div>
                <div><span className="block text-xs text-slate-500">VAT</span><strong>{totals.vat}</strong></div>
                <div><span className="block text-xs text-slate-500">Grand total</span><strong>{totals.total}</strong></div>
              </div>
              <div className="mt-5 flex justify-end gap-2"><button type="button" className="rounded-lg border px-4 py-2 text-sm" onClick={() => setOrderForm(false)}>Cancel</button><button className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white" disabled={orderMutation.isPending}>{orderMutation.isPending && <LoaderCircle className="animate-spin" size={15} />}Create</button></div>
            </form>
          </div>
        )}

        {editingOrder && (
          <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4">
            <form
              className="w-full max-w-2xl rounded-xl bg-white p-5"
              onSubmit={(event) => {
                event.preventDefault()
                orderUpdateMutation.mutate()
              }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-slate-500">Purchase order</p>
                  <h2 className="text-lg font-semibold">{editingOrder.number}</h2>
                  <p className="mt-1 text-sm text-slate-500">Status: {editingOrder.status.replaceAll('_', ' ')}</p>
                </div>
                <button type="button" className="rounded-lg border px-3 py-2 text-sm" onClick={() => setEditingOrder(null)}>Close</button>
              </div>
              {editingOrder.status !== 'draft' ? (
                <div className="mt-5 rounded-lg border border-slate-200 p-4 text-sm">
                  <p><strong>Supplier:</strong> {suppliersQuery.data?.items.find((supplier) => supplier.id === editingOrder.supplier_id)?.name ?? editingOrder.supplier_id}</p>
                  <p className="mt-2"><strong>Location:</strong> {locationsQuery.data?.find((location) => location.id === editingOrder.location_id)?.name ?? editingOrder.location_id}</p>
                  <p className="mt-2"><strong>Grand total:</strong> {editingOrder.grand_total}</p>
                  <p className="mt-2"><strong>Lines:</strong> {editingOrder.items.length}</p>
                </div>
              ) : (
                <>
                  <div className="mt-4 grid gap-3 md:grid-cols-2">
                    <label className="block"><span className="text-xs font-medium">Supplier</span><select className={fieldClass} value={supplierId} onChange={(event) => setSupplierId(event.target.value)}><option value="">Select supplier</option>{suppliersQuery.data?.items.map((supplier) => <option key={supplier.id} value={supplier.id}>{supplier.name}</option>)}</select></label>
                    <label className="block"><span className="text-xs font-medium">Deliver to</span><select className={fieldClass} value={locationId} onChange={(event) => setLocationId(event.target.value)}><option value="">Select location</option>{locationsQuery.data?.map((location) => <option key={location.id} value={location.id}>{location.name}</option>)}</select></label>
                    <label className="block"><span className="text-xs font-medium">Order date</span><input className={fieldClass} type="date" value={orderDate} onChange={(event) => setOrderDate(event.target.value)} /></label>
                    <label className="block"><span className="text-xs font-medium">Product</span><select className={fieldClass} value={productId} onChange={(event) => setProductId(event.target.value)}><option value="">Select product</option>{productsQuery.data?.items.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}</select></label>
                    <label className="block"><span className="text-xs font-medium">Quantity</span><input className={fieldClass} type="number" min="0.0001" step="0.0001" value={quantity} onChange={(event) => setQuantity(event.target.value)} /></label>
                    <label className="block"><span className="text-xs font-medium">Unit price</span><input className={fieldClass} type="number" min="0" step="0.01" value={unitPrice} onChange={(event) => setUnitPrice(event.target.value)} /></label>
                    <label className="block"><span className="text-xs font-medium">Discount %</span><input className={fieldClass} type="number" min="0" max="100" step="0.01" value={discount} onChange={(event) => setDiscount(event.target.value)} /></label>
                    <label className="flex items-center gap-2 pt-7 text-sm"><input type="checkbox" checked={pricesIncludeTax} onChange={(event) => setPricesIncludeTax(event.target.checked)} />Prices include tax</label>
                  </div>
                  <div className="mt-4 grid gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm sm:grid-cols-4">
                    <div><span className="block text-xs text-slate-500">Subtotal</span><strong>{totals.subtotal}</strong></div>
                    <div><span className="block text-xs text-slate-500">Discount</span><strong>{totals.discount}</strong></div>
                    <div><span className="block text-xs text-slate-500">VAT</span><strong>{totals.vat}</strong></div>
                    <div><span className="block text-xs text-slate-500">Grand total</span><strong>{totals.total}</strong></div>
                  </div>
                  {canManagePurchases && (
                    <div className="mt-5 flex justify-end">
                      <button className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white" disabled={orderUpdateMutation.isPending}>
                        {orderUpdateMutation.isPending && <LoaderCircle className="animate-spin" size={15} />}
                        Save draft
                      </button>
                    </div>
                  )}
                </>
              )}
            </form>
          </div>
        )}
      </section>
    </main>
  )
}
