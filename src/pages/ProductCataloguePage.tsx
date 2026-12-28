import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { LoaderCircle, Plus } from 'lucide-react'
import { useState } from 'react'
import { z } from 'zod'
import {
  createProduct,
  createProductBrand,
  createProductCategory,
  createProductUnit,
  getProductBrands,
  getProductCategories,
  getProducts,
  getProductUnits,
  type Product,
  type ProductBrand,
  type ProductCategory,
  type ProductUnit,
  type VatCode,
} from '../api/business'
import { getApiErrorMessage } from '../api/errors'
import { useAuth } from '../auth/AuthContext'

type Tab = 'products' | 'categories' | 'brands' | 'units'

const fieldClass =
  'mt-1.5 min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100'

const productSchema = z.object({
  name: z.string().trim().min(1, 'Enter a product name').max(200),
  name_ar: z.string().trim().max(200),
  description: z.string().trim().max(4000),
  sku: z.string().trim().max(80),
  barcode: z.string().trim().max(80),
  category_id: z.string(),
  brand_id: z.string(),
  unit_id: z.string().min(1, 'Select a unit'),
  selling_price: z.string().trim().regex(/^(?:0|[0-9]+)(?:\.[0-9]{1,2})?$/, 'Enter a valid price'),
  vat_code: z.enum(['', 'EX', 'OS', 'RC', 'SR', 'ZR']),
  product_type: z.enum(['stocked', 'service']),
  track_type: z.enum(['quantity', 'batch']),
  track_expiry: z.boolean(),
})

function ProductTable({ products }: { products: Product[] }) {
  if (products.length === 0) {
    return <p className="rounded-lg border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">No products yet.</p>
  }
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-left text-sm">
        <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
          <tr><th className="px-3 py-2">Product</th><th className="px-3 py-2">SKU</th><th className="px-3 py-2">Barcode</th><th className="px-3 py-2">Price</th><th className="px-3 py-2">Status</th></tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {products.map((product) => (
            <tr key={product.id}>
              <td className="px-3 py-3 font-medium text-slate-900">{product.name}</td>
              <td className="px-3 py-3">{product.sku ?? '—'}</td>
              <td className="px-3 py-3">{product.barcode ?? '—'}</td>
              <td className="px-3 py-3">{product.selling_price}</td>
              <td className="px-3 py-3">{product.active ? 'Active' : 'Inactive'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function MasterTable({
  rows,
  kind,
}: {
  rows: Array<ProductCategory | ProductBrand | ProductUnit>
  kind: 'category' | 'brand' | 'unit'
}) {
  if (rows.length === 0) {
    return <p className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">No {kind}s yet.</p>
  }
  return (
    <table className="min-w-full text-left text-sm">
      <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
        <tr><th className="px-3 py-2">Name</th>{kind === 'unit' && <><th className="px-3 py-2">Code</th><th className="px-3 py-2">Decimals</th></>}<th className="px-3 py-2">Status</th></tr>
      </thead>
      <tbody className="divide-y divide-slate-100">
        {rows.map((row) => (
          <tr key={row.id}>
            <td className="px-3 py-3 font-medium text-slate-900">{row.name}</td>
            {kind === 'unit' && <><td className="px-3 py-3">{(row as ProductUnit).code}</td><td className="px-3 py-3">{(row as ProductUnit).decimals}</td></>}
            <td className="px-3 py-3">{row.active ? 'Active' : 'Inactive'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default function ProductCataloguePage() {
  const queryClient = useQueryClient()
  const { session } = useAuth()
  const canManage = session?.permissions.includes('products.manage') ?? false
  const [tab, setTab] = useState<Tab>('products')
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [showProductForm, setShowProductForm] = useState(false)
  const [showMasterForm, setShowMasterForm] = useState(false)
  const [productForm, setProductForm] = useState<z.infer<typeof productSchema>>({
    name: '', name_ar: '', description: '', sku: '', barcode: '', category_id: '',
    brand_id: '', unit_id: '', selling_price: '0.00', vat_code: '',
    product_type: 'stocked', track_type: 'quantity', track_expiry: false,
  })
  const [masterName, setMasterName] = useState('')
  const [masterCode, setMasterCode] = useState('')
  const [masterDecimals, setMasterDecimals] = useState(0)

  const productsQuery = useQuery({ queryKey: ['catalogue', 'products', search], queryFn: () => getProducts(search) })
  const categoriesQuery = useQuery({ queryKey: ['catalogue', 'categories'], queryFn: getProductCategories })
  const brandsQuery = useQuery({ queryKey: ['catalogue', 'brands'], queryFn: getProductBrands })
  const unitsQuery = useQuery({ queryKey: ['catalogue', 'units'], queryFn: getProductUnits })

  const productMutation = useMutation({
    mutationFn: async () => {
      const values = productSchema.parse(productForm)
      return createProduct({
        name: values.name,
        name_ar: values.name_ar || null,
        description: values.description || null,
        sku: values.sku || null,
        barcode: values.barcode || null,
        category_id: values.category_id || null,
        brand_id: values.brand_id || null,
        unit_id: values.unit_id,
        selling_price: values.selling_price,
        vat_code: (values.vat_code || null) as VatCode | null,
        product_type: values.product_type,
        track_type: values.track_type,
        track_expiry: values.track_expiry,
      })
    },
    onSuccess: async () => {
      setShowProductForm(false)
      setError('')
      await queryClient.invalidateQueries({ queryKey: ['catalogue', 'products'] })
    },
    onError: (cause) => setError(getApiErrorMessage(cause, 'Could not save product')),
  })

  const masterMutation = useMutation({
    mutationFn: async () => {
      if (tab === 'categories') return createProductCategory({ name: masterName })
      if (tab === 'brands') return createProductBrand({ name: masterName })
      return createProductUnit({ name: masterName, code: masterCode, decimals: masterDecimals })
    },
    onSuccess: async () => {
      setShowMasterForm(false)
      setMasterName('')
      setMasterCode('')
      setError('')
      await queryClient.invalidateQueries({ queryKey: ['catalogue', tab] })
    },
    onError: (cause) => setError(getApiErrorMessage(cause, 'Could not save catalogue record')),
  })

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8">
      <section className="mx-auto max-w-6xl rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">Products</p><h1 className="text-2xl font-semibold text-slate-900">Catalogue</h1></div>
          {canManage && <button className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white" onClick={() => tab === 'products' ? setShowProductForm(true) : setShowMasterForm(true)}><Plus size={16} />Add {tab === 'products' ? 'product' : tab.slice(0, -1)}</button>}
        </div>
        <div className="mt-5 flex gap-2 overflow-x-auto border-b border-slate-200">
          {(['products', 'categories', 'brands', 'units'] as Tab[]).map((item) => (
            <button key={item} className={`px-3 py-2 text-sm font-medium capitalize ${tab === item ? 'border-b-2 border-indigo-600 text-indigo-700' : 'text-slate-500'}`} onClick={() => setTab(item)}>{item}</button>
          ))}
        </div>
        {error && <p className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

        {tab === 'products' && (
          <div className="mt-5">
            <input className={`${fieldClass} max-w-sm`} placeholder="Search or scan" value={search} onChange={(event) => setSearch(event.target.value)} />
            {productsQuery.isPending ? <p className="p-8 text-center text-sm text-slate-500">Loading products…</p> : <div className="mt-4"><ProductTable products={productsQuery.data?.items ?? []} /></div>}
          </div>
        )}
        {tab === 'categories' && <div className="mt-5">{categoriesQuery.isPending ? <p>Loading…</p> : <MasterTable rows={categoriesQuery.data ?? []} kind="category" />}</div>}
        {tab === 'brands' && <div className="mt-5">{brandsQuery.isPending ? <p>Loading…</p> : <MasterTable rows={brandsQuery.data ?? []} kind="brand" />}</div>}
        {tab === 'units' && <div className="mt-5">{unitsQuery.isPending ? <p>Loading…</p> : <MasterTable rows={unitsQuery.data ?? []} kind="unit" />}</div>}

        {showProductForm && (
          <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4">
            <form
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-5"
              onSubmit={(event) => {
                event.preventDefault()
                productMutation.mutate()
              }}
            >
              <h2 className="text-lg font-semibold text-slate-900">Add product</h2>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {([
                  ['name', 'Product name'], ['name_ar', 'Name (Arabic)'], ['sku', 'SKU'], ['barcode', 'Barcode'],
                  ['selling_price', 'Selling price including VAT'],
                ] as const).map(([key, label]) => (
                  <label key={key} className="block"><span className="text-xs font-medium text-slate-700">{label}</span><input className={fieldClass} value={productForm[key]} onChange={(event) => setProductForm((current) => ({ ...current, [key]: event.target.value }))} /></label>
                ))}
                <label className="block"><span className="text-xs font-medium text-slate-700">Category</span><select className={fieldClass} value={productForm.category_id} onChange={(event) => setProductForm((current) => ({ ...current, category_id: event.target.value }))}><option value="">No category</option>{categoriesQuery.data?.map((row) => <option key={row.id} value={row.id}>{row.name}</option>)}</select></label>
                <label className="block"><span className="text-xs font-medium text-slate-700">Brand</span><select className={fieldClass} value={productForm.brand_id} onChange={(event) => setProductForm((current) => ({ ...current, brand_id: event.target.value }))}><option value="">No brand</option>{brandsQuery.data?.map((row) => <option key={row.id} value={row.id}>{row.name}</option>)}</select></label>
                <label className="block"><span className="text-xs font-medium text-slate-700">Sold in</span><select className={fieldClass} value={productForm.unit_id} onChange={(event) => setProductForm((current) => ({ ...current, unit_id: event.target.value }))}><option value="">Select unit</option>{unitsQuery.data?.map((row) => <option key={row.id} value={row.id}>{row.name} ({row.code})</option>)}</select></label>
                <label className="block"><span className="text-xs font-medium text-slate-700">VAT code</span><select className={fieldClass} value={productForm.vat_code} onChange={(event) => setProductForm((current) => ({ ...current, vat_code: event.target.value as z.infer<typeof productSchema>['vat_code'] }))}><option value="">Company default</option>{['EX', 'OS', 'RC', 'SR', 'ZR'].map((code) => <option key={code} value={code}>{code}</option>)}</select></label>
                <label className="block"><span className="text-xs font-medium text-slate-700">Type</span><select className={fieldClass} value={productForm.product_type} onChange={(event) => setProductForm((current) => ({ ...current, product_type: event.target.value as 'stocked' | 'service' }))}><option value="stocked">Stocked item</option><option value="service">Service (no stock)</option></select></label>
                <label className="block"><span className="text-xs font-medium text-slate-700">Track</span><select className={fieldClass} value={productForm.track_type} onChange={(event) => setProductForm((current) => ({ ...current, track_type: event.target.value as 'quantity' | 'batch' }))}><option value="quantity">Quantity only</option><option value="batch">Batches / lots</option></select></label>
                <label className="flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={productForm.track_expiry} onChange={(event) => setProductForm((current) => ({ ...current, track_expiry: event.target.checked }))} />Track expiry dates</label>
                <label className="block md:col-span-2"><span className="text-xs font-medium text-slate-700">Description</span><textarea className={`${fieldClass} min-h-24`} value={productForm.description} onChange={(event) => setProductForm((current) => ({ ...current, description: event.target.value }))} /></label>
              </div>
              <div className="mt-5 flex justify-end gap-2"><button type="button" className="rounded-lg border px-4 py-2 text-sm" onClick={() => setShowProductForm(false)}>Cancel</button><button className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white" disabled={productMutation.isPending}>{productMutation.isPending && <LoaderCircle className="animate-spin" size={15} />}Add product</button></div>
            </form>
          </div>
        )}

        {showMasterForm && (
          <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4">
            <form className="w-full max-w-md rounded-xl bg-white p-5" onSubmit={(event) => { event.preventDefault(); masterMutation.mutate() }}>
              <h2 className="text-lg font-semibold capitalize">Add {tab.slice(0, -1)}</h2>
              <label className="mt-4 block"><span className="text-xs font-medium text-slate-700">Name</span><input className={fieldClass} value={masterName} onChange={(event) => setMasterName(event.target.value)} /></label>
              {tab === 'units' && <><label className="mt-3 block"><span className="text-xs font-medium text-slate-700">Code</span><input className={fieldClass} value={masterCode} onChange={(event) => setMasterCode(event.target.value)} /></label><label className="mt-3 block"><span className="text-xs font-medium text-slate-700">Decimals</span><input className={fieldClass} type="number" min={0} max={3} value={masterDecimals} onChange={(event) => setMasterDecimals(Number(event.target.value))} /></label></>}
              <div className="mt-5 flex justify-end gap-2"><button type="button" className="rounded-lg border px-4 py-2 text-sm" onClick={() => setShowMasterForm(false)}>Cancel</button><button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white" disabled={masterMutation.isPending}>Save</button></div>
            </form>
          </div>
        )}
      </section>
    </main>
  )
}
