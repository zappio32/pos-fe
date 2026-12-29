import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  getAccountingAccounts,
  getBalanceSheet,
  getCustomerReceipts,
  getJournalEntries,
  getProfitLoss,
  getTrialBalance,
} from '../api/accounting'
import { getCustomers, getSalesInvoices } from '../api/business'
import AccountingPage from './AccountingPage'

vi.mock('../api/accounting', () => ({
  cancelCustomerReceipt: vi.fn(),
  createCustomerReceipt: vi.fn(),
  cancelJournalEntry: vi.fn(),
  createAccountingAccount: vi.fn(),
  createJournalEntry: vi.fn(),
  getAccountingAccounts: vi.fn(),
  getBalanceSheet: vi.fn(),
  getCustomerReceipts: vi.fn(),
  getJournalEntries: vi.fn(),
  getProfitLoss: vi.fn(),
  getTrialBalance: vi.fn(),
  postCustomerReceipt: vi.fn(),
  postJournalEntry: vi.fn(),
  reverseJournalEntry: vi.fn(),
}))

vi.mock('../api/business', () => ({
  getCustomers: vi.fn(),
  getSalesInvoices: vi.fn(),
}))

vi.mock('../auth/AuthContext', () => ({
  useAuth: () => ({
    session: {
      permissions: [
        'accounting.read',
        'accounting.manage',
        'accounting.post',
        'accounting.cancel',
      ],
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
        <AccountingPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('AccountingPage', () => {
  beforeEach(() => {
    vi.mocked(getCustomerReceipts).mockResolvedValue({ items: [], total: 0 })
    vi.mocked(getCustomers).mockResolvedValue({ items: [], total: 0 })
    vi.mocked(getSalesInvoices).mockResolvedValue({ items: [], total: 0 })
    vi.mocked(getAccountingAccounts).mockResolvedValue({ items: [], total: 0 })
    vi.mocked(getJournalEntries).mockResolvedValue({ items: [], total: 0 })
    vi.mocked(getTrialBalance).mockResolvedValue({
      as_of_date: '2026-12-28',
      rows: [],
      total_debit: '0',
      total_credit: '0',
      balanced: true,
    })
    vi.mocked(getProfitLoss).mockResolvedValue({
      start_date: '2026-12-01',
      end_date: '2026-12-28',
      income: [],
      expenses: [],
      total_income: '0',
      total_expense: '0',
      net_profit: '0',
    })
    vi.mocked(getBalanceSheet).mockResolvedValue({
      as_of_date: '2026-12-28',
      assets: [],
      liabilities: [],
      equity: [],
      total_assets: '0',
      total_liabilities: '0',
      total_equity: '0',
      balanced: true,
    })
  })

  it('renders accounting tabs and empty states', async () => {
    renderPage()
    expect(await screen.findByRole('heading', { name: 'Ledger, journals and reports' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'accounts' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'journals' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'receipts' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'reports' })).toBeInTheDocument()
  })
})
