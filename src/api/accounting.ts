import { apiClient } from './client'

export interface AccountingAccount {
  id: string
  code: string
  name: string
  account_type: 'asset' | 'liability' | 'equity' | 'income' | 'expense'
  parent_id: string | null
  active: boolean
}

export interface AccountingAccountList {
  items: AccountingAccount[]
  total: number
}

export interface JournalLine {
  id: string
  account_id: string
  debit: string
  credit: string
  description: string | null
}

export interface JournalEntry {
  id: string
  number: string
  entry_date: string
  period_id: string | null
  description: string | null
  entry_type: string
  source_document_type: string | null
  source_document_id: string | null
  reversal_of_id: string | null
  status: 'draft' | 'posted' | 'cancelled'
  posted_at: string | null
  lines: JournalLine[]
}

export interface JournalEntryList {
  items: JournalEntry[]
  total: number
}

export interface TrialBalanceRow {
  account_id: string
  code: string
  name: string
  account_type: string
  debit: string
  credit: string
}

export interface TrialBalance {
  as_of_date: string
  rows: TrialBalanceRow[]
  total_debit: string
  total_credit: string
  balanced: boolean
}

export interface ProfitLossRow {
  account_id: string
  code: string
  name: string
  amount: string
}

export interface ProfitLoss {
  start_date: string
  end_date: string
  income: ProfitLossRow[]
  expenses: ProfitLossRow[]
  total_income: string
  total_expense: string
  net_profit: string
}

export interface BalanceSheet {
  as_of_date: string
  assets: ProfitLossRow[]
  liabilities: ProfitLossRow[]
  equity: ProfitLossRow[]
  total_assets: string
  total_liabilities: string
  total_equity: string
  balanced: boolean
}

export interface CustomerReceiptAllocation {
  id: string
  invoice_id: string
  amount: string
}

export interface CustomerReceipt {
  id: string
  number: string
  customer_id: string
  paid_into_account_id: string
  receipt_date: string
  amount: string
  reference: string | null
  status: 'draft' | 'posted' | 'cancelled'
  posted_at: string | null
  allocations: CustomerReceiptAllocation[]
}

export interface CustomerReceiptList {
  items: CustomerReceipt[]
  total: number
}

export async function getAccountingAccounts(search = ''): Promise<AccountingAccountList> {
  const response = await apiClient.get<AccountingAccountList>('/api/v1/accounting/accounts', {
    params: search ? { search } : undefined,
  })
  return response.data
}

export async function createAccountingAccount(input: {
  code: string
  name: string
  account_type: AccountingAccount['account_type']
  parent_id?: string | null
  active?: boolean
}): Promise<AccountingAccount> {
  const response = await apiClient.post<AccountingAccount>(
    '/api/v1/accounting/accounts',
    input,
  )
  return response.data
}

export async function getJournalEntries(statusFilter = ''): Promise<JournalEntryList> {
  const response = await apiClient.get<JournalEntryList>(
    '/api/v1/accounting/journal-entries',
    { params: statusFilter ? { status: statusFilter } : undefined },
  )
  return response.data
}

export async function createJournalEntry(input: {
  entry_date: string
  period_id?: string | null
  description?: string | null
  entry_type?: 'manual' | 'opening'
  lines: Array<{
    account_id: string
    debit: string
    credit: string
    description?: string | null
  }>
}): Promise<JournalEntry> {
  const response = await apiClient.post<JournalEntry>(
    '/api/v1/accounting/journal-entries',
    input,
  )
  return response.data
}

export async function postJournalEntry(entryId: string): Promise<JournalEntry> {
  const response = await apiClient.post<JournalEntry>(
    `/api/v1/accounting/journal-entries/${entryId}/post`,
  )
  return response.data
}

export async function cancelJournalEntry(entryId: string): Promise<JournalEntry> {
  const response = await apiClient.post<JournalEntry>(
    `/api/v1/accounting/journal-entries/${entryId}/cancel`,
  )
  return response.data
}

export async function reverseJournalEntry(
  entryId: string,
  reversalDate: string,
): Promise<JournalEntry> {
  const response = await apiClient.post<JournalEntry>(
    `/api/v1/accounting/journal-entries/${entryId}/reverse`,
    undefined,
    { params: { reversal_date: reversalDate } },
  )
  return response.data
}

export async function getTrialBalance(asOfDate: string): Promise<TrialBalance> {
  const response = await apiClient.get<TrialBalance>(
    '/api/v1/accounting/reports/trial-balance',
    { params: { as_of_date: asOfDate } },
  )
  return response.data
}

export async function getProfitLoss(
  startDate: string,
  endDate: string,
): Promise<ProfitLoss> {
  const response = await apiClient.get<ProfitLoss>(
    '/api/v1/accounting/reports/profit-loss',
    { params: { start_date: startDate, end_date: endDate } },
  )
  return response.data
}

export async function getBalanceSheet(asOfDate: string): Promise<BalanceSheet> {
  const response = await apiClient.get<BalanceSheet>(
    '/api/v1/accounting/reports/balance-sheet',
    { params: { as_of_date: asOfDate } },
  )
  return response.data
}

export async function getCustomerReceipts(statusFilter = ''): Promise<CustomerReceiptList> {
  const response = await apiClient.get<CustomerReceiptList>(
    '/api/v1/accounting/customer-receipts',
    { params: statusFilter ? { status: statusFilter } : undefined },
  )
  return response.data
}

export async function createCustomerReceipt(input: {
  customer_id: string
  paid_into_account_id: string
  receipt_date: string
  amount: string
  reference?: string | null
  allocations: Array<{ invoice_id: string; amount: string }>
}): Promise<CustomerReceipt> {
  const response = await apiClient.post<CustomerReceipt>(
    '/api/v1/accounting/customer-receipts',
    input,
  )
  return response.data
}

export async function postCustomerReceipt(receiptId: string): Promise<CustomerReceipt> {
  const response = await apiClient.post<CustomerReceipt>(
    `/api/v1/accounting/customer-receipts/${receiptId}/post`,
  )
  return response.data
}

export async function cancelCustomerReceipt(receiptId: string): Promise<CustomerReceipt> {
  const response = await apiClient.post<CustomerReceipt>(
    `/api/v1/accounting/customer-receipts/${receiptId}/cancel`,
  )
  return response.data
}
