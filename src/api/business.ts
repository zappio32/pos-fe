import { apiClient } from './client'
import type { LocationSummary } from './identity'

export type Emirate =
  | 'Abu Dhabi'
  | 'Dubai'
  | 'Sharjah'
  | 'Ajman'
  | 'Umm Al Quwain'
  | 'Ras Al Khaimah'
  | 'Fujairah'

export type Jurisdiction = 'Mainland' | 'Free zone' | 'Designated zone'

export type BusinessType =
  | 'Retail'
  | 'General retail'
  | 'Grocery and supermarket'
  | 'Fashion and apparel'
  | 'Electronics and mobiles'
  | 'Department store'
  | 'Furniture'
  | 'Modular furniture'
  | 'Modular kitchens'
  | 'Tiles and flooring'
  | 'Sanitary ware and bathrooms'
  | 'Building materials'

export interface CompanyProfile {
  id: string
  name: string
  code: string | null
  name_ar: string | null
  contact_email: string | null
  contact_phone: string | null
  registered_address: string | null
  vat_trn: string | null
  vat_registered: boolean
  emirate: Emirate | null
  jurisdiction: Jurisdiction | null
  business_type: BusinessType | null
}

export type CompanyProfileUpdate = Partial<Omit<CompanyProfile, 'id' | 'code'>>

export type LocationType = 'branch' | 'store' | 'office' | 'warehouse'

export interface LocationCreateInput {
  name: string
  code: string | null
  name_ar?: string | null
  contact_email?: string | null
  contact_phone?: string | null
  address?: string | null
  address_ar?: string | null
  emirate?: Emirate | null
  location_type: LocationType
  active?: boolean
}

export interface LocationDetails extends LocationSummary {
  name_ar: string | null
  contact_email: string | null
  contact_phone: string | null
  address: string | null
  address_ar: string | null
  emirate: Emirate | null
}

export interface LocationUpdateInput {
  name?: string
  code?: string | null
  name_ar?: string | null
  contact_email?: string | null
  contact_phone?: string | null
  address?: string | null
  address_ar?: string | null
  emirate?: Emirate | null
  location_type?: LocationType
  active?: boolean
}

export async function getManagedLocations(): Promise<LocationDetails[]> {
  const response = await apiClient.get<LocationDetails[]>('/api/v1/locations/manage')
  return response.data
}

export async function getCompanyProfile(): Promise<CompanyProfile> {
  const response = await apiClient.get<CompanyProfile>('/api/v1/company')
  return response.data
}

export async function updateCompanyProfile(
  input: CompanyProfileUpdate,
): Promise<CompanyProfile> {
  const response = await apiClient.patch<CompanyProfile>('/api/v1/company', input)
  return response.data
}

export async function createLocation(input: LocationCreateInput): Promise<LocationDetails> {
  const response = await apiClient.post<LocationDetails>('/api/v1/locations', input)
  return response.data
}

export async function updateLocation(
  locationId: string,
  input: LocationUpdateInput,
): Promise<LocationDetails> {
  const response = await apiClient.patch<LocationDetails>(
    `/api/v1/locations/${locationId}`,
    input,
  )
  return response.data
}

export type ProductType = 'stocked' | 'service'
export type TrackType = 'quantity' | 'batch'
export type VatCode = 'EX' | 'OS' | 'RC' | 'SR' | 'ZR'

export interface ProductCategory {
  id: string
  name: string
  name_ar: string | null
  active: boolean
}

export interface ProductBrand {
  id: string
  name: string
  name_ar: string | null
  active: boolean
}

export interface ProductUnit {
  id: string
  name: string
  code: string
  name_ar: string | null
  decimals: number
  active: boolean
}

export interface Product {
  id: string
  name: string
  name_ar: string | null
  description: string | null
  sku: string | null
  barcode: string | null
  category_id: string | null
  brand_id: string | null
  unit_id: string
  selling_price: string
  vat_code: VatCode | null
  product_type: ProductType
  track_type: TrackType
  track_expiry: boolean
  active: boolean
}

export interface ProductList {
  items: Product[]
  total: number
}

export async function getProductCategories(): Promise<ProductCategory[]> {
  const response = await apiClient.get<ProductCategory[]>('/api/v1/product-categories')
  return response.data
}

export async function createProductCategory(input: {
  name: string
  name_ar?: string | null
  active?: boolean
}): Promise<ProductCategory> {
  const response = await apiClient.post<ProductCategory>(
    '/api/v1/product-categories',
    input,
  )
  return response.data
}

export async function getProductBrands(): Promise<ProductBrand[]> {
  const response = await apiClient.get<ProductBrand[]>('/api/v1/product-brands')
  return response.data
}

export async function createProductBrand(input: {
  name: string
  name_ar?: string | null
  active?: boolean
}): Promise<ProductBrand> {
  const response = await apiClient.post<ProductBrand>('/api/v1/product-brands', input)
  return response.data
}

export async function getProductUnits(): Promise<ProductUnit[]> {
  const response = await apiClient.get<ProductUnit[]>('/api/v1/product-units')
  return response.data
}

export async function createProductUnit(input: {
  name: string
  code: string
  name_ar?: string | null
  decimals?: number
  active?: boolean
}): Promise<ProductUnit> {
  const response = await apiClient.post<ProductUnit>('/api/v1/product-units', input)
  return response.data
}

export async function getProducts(search = ''): Promise<ProductList> {
  const response = await apiClient.get<ProductList>('/api/v1/products', {
    params: search ? { search } : undefined,
  })
  return response.data
}

export async function createProduct(input: {
  name: string
  name_ar?: string | null
  description?: string | null
  sku?: string | null
  barcode?: string | null
  category_id?: string | null
  brand_id?: string | null
  unit_id: string
  selling_price: string
  vat_code?: VatCode | null
  product_type: ProductType
  track_type: TrackType
  track_expiry: boolean
  active?: boolean
}): Promise<Product> {
  const response = await apiClient.post<Product>('/api/v1/products', input)
  return response.data
}

export async function updateProduct(
  productId: string,
  input: Record<string, unknown>,
): Promise<Product> {
  const response = await apiClient.patch<Product>(
    `/api/v1/products/${productId}`,
    input,
  )
  return response.data
}

export type PurchaseOrderStatus =
  | 'draft'
  | 'waiting_for_approval'
  | 'approved'
  | 'sent'
  | 'partly_received'
  | 'received'
  | 'closed'
  | 'cancelled'

export interface Supplier {
  id: string
  code: string
  name: string
  name_ar: string | null
  phone: string | null
  email: string | null
  vat_trn: string | null
  currency: 'AED' | 'SAR' | 'USD'
  payment_terms_days: number
  delivery_time_days: number | null
  address: string | null
  address_ar: string | null
  note: string | null
  active: boolean
}

export interface SupplierList {
  items: Supplier[]
  total: number
}

export interface PurchaseOrderItem {
  id: string
  product_id: string
  unit_id: string
  product_name: string
  sku: string | null
  unit_code: string
  quantity: string
  unit_price: string
  discount_percent: string
  vat_code: VatCode | null
  tax_amount: string
  line_total: string
}

export interface PurchaseOrder {
  id: string
  number: string
  supplier_id: string
  location_id: string
  order_date: string
  expected_date: string | null
  supplier_reference: string | null
  prices_include_tax: boolean
  status: PurchaseOrderStatus
  note: string | null
  subtotal: string
  discount_total: string
  tax_total: string
  grand_total: string
  items: PurchaseOrderItem[]
}

export interface PurchaseOrderList {
  items: PurchaseOrder[]
  total: number
}

export async function getSuppliers(search = ''): Promise<SupplierList> {
  const response = await apiClient.get<SupplierList>('/api/v1/suppliers', {
    params: search ? { search } : undefined,
  })
  return response.data
}

export async function createSupplier(input: {
  name: string
  name_ar?: string | null
  phone?: string | null
  email?: string | null
  vat_trn?: string | null
  currency: 'AED' | 'SAR' | 'USD'
  payment_terms_days: number
  delivery_time_days?: number | null
  address?: string | null
  address_ar?: string | null
  note?: string | null
  active?: boolean
}): Promise<Supplier> {
  const response = await apiClient.post<Supplier>('/api/v1/suppliers', input)
  return response.data
}

export async function updateSupplier(
  supplierId: string,
  input: Record<string, unknown>,
): Promise<Supplier> {
  const response = await apiClient.patch<Supplier>(
    `/api/v1/suppliers/${supplierId}`,
    input,
  )
  return response.data
}

export async function getPurchaseOrders(search = ''): Promise<PurchaseOrderList> {
  const response = await apiClient.get<PurchaseOrderList>('/api/v1/purchase-orders', {
    params: search ? { search } : undefined,
  })
  return response.data
}

export async function getPurchaseOrder(purchaseOrderId: string): Promise<PurchaseOrder> {
  const response = await apiClient.get<PurchaseOrder>(
    `/api/v1/purchase-orders/${purchaseOrderId}`,
  )
  return response.data
}

export async function createPurchaseOrder(input: {
  supplier_id: string
  location_id: string
  order_date: string
  expected_date?: string | null
  supplier_reference?: string | null
  prices_include_tax: boolean
  note?: string | null
  items: Array<{
    product_id: string
    quantity: string
    unit_price: string
    discount_percent: string
  }>
}): Promise<PurchaseOrder> {
  const response = await apiClient.post<PurchaseOrder>('/api/v1/purchase-orders', input)
  return response.data
}

export async function updatePurchaseOrder(
  purchaseOrderId: string,
  input: Record<string, unknown>,
): Promise<PurchaseOrder> {
  const response = await apiClient.patch<PurchaseOrder>(
    `/api/v1/purchase-orders/${purchaseOrderId}`,
    input,
  )
  return response.data
}

export async function setPurchaseOrderStatus(
  purchaseOrderId: string,
  status: PurchaseOrderStatus,
): Promise<PurchaseOrder> {
  const response = await apiClient.post<PurchaseOrder>(
    `/api/v1/purchase-orders/${purchaseOrderId}/status`,
    { status },
  )
  return response.data
}

export async function cancelPurchaseOrder(purchaseOrderId: string): Promise<PurchaseOrder> {
  const response = await apiClient.post<PurchaseOrder>(
    `/api/v1/purchase-orders/${purchaseOrderId}/cancel`,
  )
  return response.data
}

export interface Customer {
  id: string
  code: string
  name: string
  name_ar: string | null
  customer_type: 'business' | 'individual'
  contact_person: string | null
  contact_role: string | null
  phone: string | null
  alternate_phone: string | null
  email: string | null
  vat_trn: string | null
  currency: 'AED' | 'SAR' | 'USD'
  payment_terms_days: number
  credit_limit: string | null
  price_list: 'usual' | 'retail' | 'wholesale'
  address: string | null
  address_ar: string | null
  city: string | null
  birthday_day: number | null
  birthday_month: number | null
  emirate: string | null
  jurisdiction: string | null
  country_code: string | null
  street_building: string | null
  state_or_province: string | null
  legal_registration_type: string | null
  legal_registration_number: string | null
  issuing_authority: string | null
  passport_country_code: string | null
  e_invoicing_tin: string | null
  note: string | null
  active: boolean
}

export interface CustomerList {
  items: Customer[]
  total: number
}

export interface CustomerTransaction {
  kind: 'quotation' | 'sales_order'
  id: string
  number: string
  document_date: string
  status: string
  grand_total: string
}

export interface CustomerTransactionList {
  items: CustomerTransaction[]
}

export interface SalesLine {
  id: string
  product_id: string
  unit_id: string
  product_name: string
  sku: string | null
  unit_code: string
  quantity: string
  unit_price: string
  discount_percent: string
  vat_code: VatCode | null
  tax_amount: string
  line_total: string
}

export interface SalesQuotation {
  id: string
  number: string
  customer_id: string
  location_id: string
  quotation_date: string
  valid_until: string | null
  sales_channel: 'business' | 'store' | 'online'
  customer_reference: string | null
  acquisition_source: string
  campaign_code: string | null
  prices_include_tax: boolean
  status: 'draft' | 'sent' | 'accepted' | 'declined' | 'turned_into_order' | 'cancelled'
  note: string | null
  subtotal: string
  discount_total: string
  tax_total: string
  grand_total: string
  converted_order_id: string | null
  lines: SalesLine[]
}

export interface SalesQuotationList {
  items: SalesQuotation[]
  total: number
}

export interface SalesOrder {
  id: string
  number: string
  customer_id: string
  location_id: string
  order_date: string
  delivery_wanted_by: string | null
  customer_reference: string | null
  sales_channel: 'business' | 'store' | 'online'
  acquisition_source: string
  campaign_code: string | null
  prices_include_tax: boolean
  status: 'draft' | 'waiting_for_approval' | 'confirmed' | 'partly_delivered' | 'delivered' | 'closed' | 'cancelled'
  note: string | null
  subtotal: string
  discount_total: string
  tax_total: string
  grand_total: string
  source_quotation_id: string | null
  lines: SalesLine[]
}

export interface SalesOrderList {
  items: SalesOrder[]
  total: number
}

export interface SalesDeliveryLine {
  id: string
  product_id: string
  unit_id: string
  product_name: string
  sku: string | null
  unit_code: string
  quantity: string
}

export interface SalesDelivery {
  id: string
  number: string | null
  customer_id: string
  location_id: string
  order_id: string | null
  delivery_date: string
  time_slot: string | null
  driver_or_fitter: string | null
  delivery_address: string | null
  status: 'draft' | 'scheduled' | 'posted' | 'cancelled'
  note: string | null
  lines: SalesDeliveryLine[]
}

export interface SalesDeliveryList {
  items: SalesDelivery[]
  total: number
}

export interface SalesInvoice {
  id: string
  number: string | null
  customer_id: string
  location_id: string
  order_id: string | null
  delivery_ids: string[]
  invoice_type: 'invoice' | 'advance_tax_invoice' | 'credit_note' | 'debit_note'
  invoice_date: string
  due_date: string | null
  customer_reference: string | null
  prices_include_tax: boolean
  status: 'draft' | 'posted' | 'cancelled'
  note: string | null
  subtotal: string
  discount_total: string
  tax_total: string
  grand_total: string
  lines: SalesLine[]
}

export interface SalesInvoiceList {
  items: SalesInvoice[]
  total: number
}

export async function getCustomers(search = ''): Promise<CustomerList> {
  const response = await apiClient.get<CustomerList>('/api/v1/customers', {
    params: search ? { search } : undefined,
  })
  return response.data
}

export async function createCustomer(input: Record<string, unknown>): Promise<Customer> {
  const response = await apiClient.post<Customer>('/api/v1/customers', input)
  return response.data
}

export async function updateCustomer(
  customerId: string,
  input: Record<string, unknown>,
): Promise<Customer> {
  const response = await apiClient.patch<Customer>(`/api/v1/customers/${customerId}`, input)
  return response.data
}

export async function getCustomerTransactions(customerId: string): Promise<CustomerTransactionList> {
  const response = await apiClient.get<CustomerTransactionList>(
    `/api/v1/customers/${customerId}/transactions`,
  )
  return response.data
}

export async function getSalesQuotations(search = ''): Promise<SalesQuotationList> {
  const response = await apiClient.get<SalesQuotationList>('/api/v1/sales-quotations', {
    params: search ? { search } : undefined,
  })
  return response.data
}

export async function createSalesQuotation(input: {
  customer_id: string
  location_id: string
  quotation_date: string
  valid_until?: string | null
  sales_channel: 'business' | 'store' | 'online'
  customer_reference?: string | null
  acquisition_source: string
  campaign_code?: string | null
  prices_include_tax: boolean
  note?: string | null
  items: Array<{ product_id: string; quantity: string; unit_price: string; discount_percent: string }>
}): Promise<SalesQuotation> {
  const response = await apiClient.post<SalesQuotation>('/api/v1/sales-quotations', input)
  return response.data
}

export async function updateSalesQuotation(
  quotationId: string,
  input: Record<string, unknown>,
): Promise<SalesQuotation> {
  const response = await apiClient.patch<SalesQuotation>(
    `/api/v1/sales-quotations/${quotationId}`,
    input,
  )
  return response.data
}

export async function convertSalesQuotation(quotationId: string): Promise<{ order_id: string; number: string }> {
  const response = await apiClient.post<{ order_id: string; number: string }>(
    `/api/v1/sales-quotations/${quotationId}/convert-to-order`,
  )
  return response.data
}

export async function setSalesQuotationStatus(
  quotationId: string,
  status: 'sent' | 'accepted' | 'declined' | 'cancelled',
): Promise<SalesQuotation> {
  const response = await apiClient.post<SalesQuotation>(
    `/api/v1/sales-quotations/${quotationId}/status`,
    { status },
  )
  return response.data
}

export async function getSalesOrders(search = ''): Promise<SalesOrderList> {
  const response = await apiClient.get<SalesOrderList>('/api/v1/sales-orders', {
    params: search ? { search } : undefined,
  })
  return response.data
}

export async function createSalesOrder(input: {
  customer_id: string
  location_id: string
  order_date: string
  delivery_wanted_by?: string | null
  customer_reference?: string | null
  sales_channel: 'business' | 'store' | 'online'
  acquisition_source: string
  campaign_code?: string | null
  prices_include_tax: boolean
  note?: string | null
  items: Array<{ product_id: string; quantity: string; unit_price: string; discount_percent: string }>
}): Promise<SalesOrder> {
  const response = await apiClient.post<SalesOrder>('/api/v1/sales-orders', input)
  return response.data
}

export async function updateSalesOrder(
  orderId: string,
  input: Record<string, unknown>,
): Promise<SalesOrder> {
  const response = await apiClient.patch<SalesOrder>(
    `/api/v1/sales-orders/${orderId}`,
    input,
  )
  return response.data
}

export async function setSalesOrderStatus(
  orderId: string,
  status: 'waiting_for_approval' | 'confirmed' | 'partly_delivered' | 'delivered' | 'closed' | 'cancelled',
): Promise<SalesOrder> {
  const response = await apiClient.post<SalesOrder>(
    `/api/v1/sales-orders/${orderId}/status`,
    { status },
  )
  return response.data
}

export async function cancelSalesOrder(orderId: string): Promise<SalesOrder> {
  const response = await apiClient.post<SalesOrder>(
    `/api/v1/sales-orders/${orderId}/cancel`,
  )
  return response.data
}

export async function getSalesDeliveries(
  searchStatus = '',
  search = '',
): Promise<SalesDeliveryList> {
  const response = await apiClient.get<SalesDeliveryList>('/api/v1/sales-deliveries', {
    params: {
      ...(searchStatus ? { status: searchStatus } : {}),
      ...(search ? { search } : {}),
    },
  })
  return response.data
}

export async function getSalesDelivery(deliveryId: string): Promise<SalesDelivery> {
  const response = await apiClient.get<SalesDelivery>(
    `/api/v1/sales-deliveries/${deliveryId}`,
  )
  return response.data
}

export async function createSalesDelivery(input: Record<string, unknown>): Promise<SalesDelivery> {
  const response = await apiClient.post<SalesDelivery>('/api/v1/sales-deliveries', input)
  return response.data
}

export async function setSalesDeliveryStatus(
  deliveryId: string,
  status: 'scheduled' | 'posted' | 'cancelled',
): Promise<SalesDelivery> {
  const response = await apiClient.post<SalesDelivery>(
    `/api/v1/sales-deliveries/${deliveryId}/status`,
    { status },
  )
  return response.data
}

export async function getSalesInvoices(
  invoiceType = '',
  status = '',
  search = '',
): Promise<SalesInvoiceList> {
  const response = await apiClient.get<SalesInvoiceList>('/api/v1/sales-invoices', {
    params: {
      ...(invoiceType ? { invoice_type: invoiceType } : {}),
      ...(status ? { status } : {}),
      ...(search ? { search } : {}),
    },
  })
  return response.data
}

export async function getSalesInvoice(invoiceId: string): Promise<SalesInvoice> {
  const response = await apiClient.get<SalesInvoice>(
    `/api/v1/sales-invoices/${invoiceId}`,
  )
  return response.data
}

export async function createSalesInvoice(input: Record<string, unknown>): Promise<SalesInvoice> {
  const response = await apiClient.post<SalesInvoice>('/api/v1/sales-invoices', input)
  return response.data
}

export async function postSalesInvoice(invoiceId: string): Promise<SalesInvoice> {
  const response = await apiClient.post<SalesInvoice>(
    `/api/v1/sales-invoices/${invoiceId}/post`,
  )
  return response.data
}

export async function cancelSalesInvoice(invoiceId: string): Promise<SalesInvoice> {
  const response = await apiClient.post<SalesInvoice>(
    `/api/v1/sales-invoices/${invoiceId}/cancel`,
  )
  return response.data
}
